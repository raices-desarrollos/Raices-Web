import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trackContactFormSubmitted, trackInterestFormSubmitted, trackInterestStep } from './analytics.js';

test('generate_lead se emite una vez por captación exitosa y no repite la etapa al volver', () => {
  const hits = [];
  globalThis.window = {
    __raicesTrack(name, params) {
      hits.push({ name, params });
    },
  };

  trackContactFormSubmitted('ceibo-vidal', 'contact-1');
  trackContactFormSubmitted('ceibo-vidal', 'contact-1');
  trackContactFormSubmitted('general', '');
  trackInterestFormSubmitted('ceibo-vidal', 'interest-1');
  trackInterestFormSubmitted('ceibo-vidal', 'interest-1');
  trackInterestStep('ceibo-vidal', 'typologies', 'viewed');
  trackInterestStep('ceibo-vidal', 'typologies', 'completed');

  assert.deepEqual(
    hits.map((hit) => hit.name),
    ['contact_form_submitted', 'generate_lead', 'interest_form_submitted', 'generate_lead', 'interest_form_step_completed'],
  );
  assert.equal(hits[1].params.form_type, 'contact');
  assert.equal(hits[1].params.project, 'ceibo-vidal');
  assert.equal(hits[3].params.form_type, 'interest');
  assert.equal(JSON.stringify(hits).includes('contact-1'), false);
  assert.equal(JSON.stringify(hits).includes('interest-1'), false);
});
