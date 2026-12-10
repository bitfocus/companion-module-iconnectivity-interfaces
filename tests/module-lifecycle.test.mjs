import assert from 'node:assert/strict'
import test from 'node:test'
import { profileForTngProduct } from '../dist/devices.js'
import {
	allocatePort,
	createModule,
	FakeRegularRtpDevice,
	moduleConfig,
	sleep,
	waitFor,
} from './support/regular-rtp-device.mjs'

async function startMonitored(deviceOptions = {}, configOverrides = {}) {
	const device = new FakeRegularRtpDevice({ port: allocatePort(), ...deviceOptions })
	await device.start()
	const module = createModule()
	await module.instance.init(moduleConfig({ remotePort: device.port, ...configOverrides }))
	await waitFor(
		() => /live notifications registered/.test(module.record.variables.state_monitoring),
		5000,
		'registration',
	)
	return { device, ...module }
}

async function stop({ instance, device }) {
	await instance.destroy()
	device?.close()
}

test('reports Connecting at startup while the interface is offline', async () => {
	const { instance, lastStatus } = createModule()
	await instance.init(moduleConfig({ remotePort: allocatePort() }))
	try {
		assert.deepEqual(lastStatus(), { status: 'connecting', message: 'Waiting for selected RTP-MIDI port' })
	} finally {
		await instance.destroy()
	}
})

test('reports Connecting immediately after reconfiguring to an unreachable interface', async () => {
	const setup = await startMonitored()
	try {
		assert.equal(setup.lastStatus().status, 'ok')
		const checks = setup.record.feedbackChecks
		await setup.instance.configUpdated(moduleConfig({ remotePort: allocatePort() }))
		assert.equal(setup.lastStatus().status, 'connecting')
		assert.equal(setup.record.variables.online, false)
		assert.ok(setup.record.feedbackChecks > checks, 'the online feedback must be re-evaluated')
	} finally {
		await stop(setup)
	}
})

test('saving settings with a fixed local RTP port reconnects instead of failing to bind', async () => {
	const localPort = allocatePort()
	const setup = await startMonitored({}, { localPort })
	try {
		assert.equal(setup.lastStatus().status, 'ok')
		await setup.instance.configUpdated(moduleConfig({ remotePort: setup.device.port, localPort, presetChannel: 2 }))
		assert.equal(setup.record.variables.online, false, 'saving settings restarts the connection')
		await waitFor(
			() => setup.record.variables.online === true && setup.lastStatus().status === 'ok',
			7000,
			'reconnection on the same fixed local port',
		)
		assert.doesNotMatch(setup.lastStatus().message ?? '', /EADDRINUSE/)
	} finally {
		await stop(setup)
	}
})

test('periodic status reads do not rebuild the Companion surface', async () => {
	const setup = await startMonitored()
	try {
		const before = setup.record.actionDefinitions
		const reads = setup.device.tngRequests().length
		// A read is due 3 s after the previous one and is started on the next 1 s poll tick, so allow
		// up to about 4 s plus scheduling slack on a busy machine.
		await waitFor(() => setup.device.tngRequests().length > reads, 7000, 'a periodic status read')
		await sleep(300) // let its replies be applied before checking the surface
		assert.equal(setup.record.actionDefinitions, before)
	} finally {
		await stop(setup)
	}
})

test('a notification and a Program Change in one RTP packet are both delivered', async () => {
	const setup = await startMonitored({ scene: 2 })
	try {
		assert.equal(setup.record.variables.current_scene, 'B')
		const count = setup.record.variables.midi_in_count
		const notification = setup.device.notification([0x50, 3, 1, 6, 3, 1, 3, 4, 1], setup.device.hostSessionId)
		// Scene A notification, delta time 0, then Program Change on channel 5.
		setup.device.session.send([...notification, 0x00, 0xc4, 0x09])
		await waitFor(() => setup.record.variables.current_scene === 'A', 2000, 'Scene A notification')
		await waitFor(() => setup.record.variables.midi_in_count === count + 1, 2000, 'Program Change')
		assert.equal(setup.record.variables.lastMessage, 'program_5_9')
	} finally {
		await stop(setup)
	}
})

test('a burst of incoming MIDI Clock does not republish every variable for each packet', async () => {
	const setup = await startMonitored({}, { receiveMidiClock: false })
	try {
		await sleep(300) // let start-up publications settle
		const writes = setup.record.variableWrites
		for (let i = 0; i < 50; i++) setup.device.session.send([0xf8])
		await waitFor(() => setup.instance.state.lastSeen > 0, 1000, 'clock packets')
		await sleep(300)
		assert.ok(
			setup.record.variableWrites - writes < 10,
			`expected a handful of variable updates, got ${setup.record.variableWrites - writes}`,
		)
	} finally {
		await stop(setup)
	}
})

test('Refresh re-reads Scene through regular RTP and never sends legacy SysEx to TNG devices', async () => {
	const setup = await startMonitored({ scene: 1 })
	try {
		assert.equal(setup.record.variables.current_scene, 'A')
		setup.device.scene = 2
		const before = setup.device.received.length
		await waitFor(() => !setup.instance.stateReadTimeout && setup.instance.pendingStateReads.size === 0, 4000, 'idle')
		setup.instance.requestRefresh()
		await waitFor(() => setup.record.variables.current_scene === 'B', 3000, 'refreshed Scene')
		const sent = setup.device.received.slice(before)
		assert.ok(sent.length > 0)
		for (const midi of sent) assert.deepEqual(midi.slice(0, 5), [0xf0, 0x00, 0x01, 0x73, 0x7d], 'TNG prefix only')
	} finally {
		await stop(setup)
	}
})

test('Scene and mixer snapshot recalls refuse channels that would also trigger another selector', async () => {
	const { instance } = createModule()
	instance.config = moduleConfig({ presetChannel: 1, sceneChannel: 1 })
	instance.state.profile = profileForTngProduct(17)
	assert.throws(() => instance.recallScene('A'), /same as the preset recall channel/)
	instance.config = moduleConfig({ presetChannel: 1, sceneChannel: 2, mixerSnapshotChannel: 2 })
	assert.throws(() => instance.recallMixerSnapshot(1), /same as the Scene A\/B channel/)
	await instance.destroy()
})
