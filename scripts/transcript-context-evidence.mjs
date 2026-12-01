import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

export const contextEvidence = JSON.parse(fs.readFileSync('maintenance/transcript-context-review-2026-10-13/evidence.json'))
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const listener = JSON.parse(fs.readFileSync('maintenance/listener-feedback-2026-10-13.json'))
const remaining = JSON.parse(fs.readFileSync('maintenance/remaining-audio-review-2026-10-13/evidence.json'))

// Follow later, reversible text-review evidence before checking immutable older reviews.
export function beforeContextualTextReviews(transcript) {
  const segments = structuredClone(transcript.segments)
  let path = transcript.contextualReview?.evidencePath
  const visited = new Set()
  while (path) {
    assert.match(path, /^maintenance\/[a-z0-9-]+\/evidence\.json$/)
    assert.ok(!visited.has(path), 'Review evidence must not contain a cycle')
    visited.add(path)
    const record = JSON.parse(fs.readFileSync(path)).recordings.find(r => r.resourceId === transcript.resourceId)
    assert.ok(record, 'Later review must identify this transcript')
    assert.equal(record.captionSourceSha256, transcript.captionSourceSha256)
    assert.equal(hash(segments), record.publishedSegmentsSha256)
    for (const change of [...record.corrections].reverse()) {
      assert.equal(segments[change.index].text, change.replacement)
      assert.equal(segments[change.index].start, change.start)
      segments[change.index].text = change.original
    }
    assert.equal(hash(segments), record.originalPublishedSegmentsSha256)
    path = record.previousReviewEvidencePath
  }
  return segments
}

export function beforeRemainingReview(transcript) {
  const segments = beforeContextualTextReviews(transcript)
  const review = remaining.reviews.find(r => r.resourceId === transcript.resourceId)
  if (!review) return segments
  assert.equal(hash(segments), review.publishedSegmentsSha256)
  for (const change of remaining.changes.filter(c => c.resourceId === transcript.resourceId).reverse()) {
    assert.deepEqual(segments[change.segmentIndex], change.replacement)
    assert.equal(change.original.start, change.replacement.start)
    assert.equal(change.original.end, change.replacement.end)
    segments[change.segmentIndex] = structuredClone(change.original)
  }
  assert.equal(hash(segments), review.originalSegmentsSha256)
  return segments
}

export function beforeListenerReview(transcript) {
  const segments = beforeRemainingReview(transcript)
  if (transcript.resourceId !== listener.resourceId) return segments
  assert.equal(hash(segments), listener.publishedSegmentsSha256)
  const index = segments.findIndex(s => s.start === listener.replacement.start)
  assert.deepEqual(segments[index], listener.replacement)
  assert.equal(listener.original.start, listener.replacement.start)
  assert.equal(listener.original.end, listener.replacement.end)
  segments[index] = structuredClone(listener.original)
  assert.equal(hash(segments), listener.originalSegmentsSha256)
  return segments
}

// Restore the previous published state before testing earlier immutable repairs.
export function beforeContextReview(transcript) {
  const segments = beforeListenerReview(transcript)
  const review = contextEvidence.reviews.find(r => r.resourceId === transcript.resourceId)
  assert.ok(review)
  assert.equal(hash(segments), review.publishedSegmentsSha256)
  for (const change of contextEvidence.changes.filter(c => c.resourceId === transcript.resourceId).reverse()) {
    assert.deepEqual(segments[change.segmentIndex], change.replacement)
    assert.equal(change.original.start, change.replacement.start)
    assert.equal(change.original.end, change.replacement.end)
    segments[change.segmentIndex] = structuredClone(change.original)
  }
  assert.equal(hash(segments), review.originalSegmentsSha256)
  return segments
}
