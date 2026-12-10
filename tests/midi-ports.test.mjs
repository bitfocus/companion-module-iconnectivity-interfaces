import assert from 'node:assert/strict'
import test from 'node:test'
import { listInputs, listOutputs, MidiTransport } from '../dist/midi.js'

// On hosts without a usable MIDI system (for example Linux without an ALSA sequencer)
// the USB MIDI library fails to initialise; RTP-MIDI and the settings page must still work.
test('USB MIDI port lists never throw, even without a usable MIDI system', () => {
	assert.ok(Array.isArray(listInputs()))
	assert.ok(Array.isArray(listOutputs()))
})

test('opening USB MIDI ports that do not exist reports failure instead of throwing', () => {
	const transport = new MidiTransport()
	assert.equal(
		transport.open('No such input', 'No such output', () => {}),
		false,
	)
	transport.close()
})
