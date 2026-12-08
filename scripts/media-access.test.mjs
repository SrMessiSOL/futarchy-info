import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const rows = JSON.parse(fs.readFileSync('content/resources.json'))
const notes = JSON.parse(fs.readFileSync('content/media-notes.json'))
const transcripts = JSON.parse(fs.readFileSync('content/transcripts.json'))

test('public transcripts have publisher-scoped permission, provenance and usable timed segments', () => {
  const ids = new Set()
  for (const transcript of transcripts) {
    assert.ok(!ids.has(transcript.resourceId)); ids.add(transcript.resourceId)
    const resource = rows.find(row => row.id === transcript.resourceId)
    assert.ok(resource && !resource.catalogOnly && !resource.duplicateOf)
    if (transcript.resourceId === 'ika-final-wallet-space-2026') {
      assert.equal(transcript.publisher, 'Ika')
      assert.equal(resource.url, 'https://x.com/i/spaces/1mdRmXZoYgzKZK')
      assert.match(resource.author, /^Ika /)
      assert.equal(transcript.permission.grantedAt, '2026-12-08')
      assert.match(transcript.permission.grantedBy, /confirming Ika permission/)
      assert.match(transcript.permission.scope, /1mdRmXZoYgzKZK only/)
    } else {
      assert.equal(transcript.publisher, 'OwnershipFM')
      assert.match(resource.author, /ownership/i)
      assert.equal(transcript.permission.grantedAt, '2026-10-12')
    }
    if (transcript.kind === 'publisher-auto-captions') {
      assert.equal(transcript.audioSha256, null)
      assert.match(transcript.sourceUrl, /^https:\/\/www\.youtube\.com\/watch\?v=/)
      assert.match(transcript.captionSourceSha256, /^[a-f0-9]{64}$/)
      assert.equal(transcript.captionSourceSha256, transcript.researchTranscriptSha256)
      assert.match(transcript.timestampAdjustments, /inferred intervals/)
      if (transcript.contextualReview) {
        assert.equal(transcript.contextualReview.method, 'complete-contextual-text-review')
        assert.equal(transcript.contextualReview.manualAudioReview, false)
        assert.match(transcript.contextualReview.checkedAt, /^\d{4}-\d{2}-\d{2}$/)
        assert.match(transcript.reviewBoundary, /not a manual audio review/)
        assert.match(transcript.contextualReview.evidencePath, /^maintenance\/[a-z0-9-]+\/evidence\.json$/)
        const evidence = JSON.parse(fs.readFileSync(transcript.contextualReview.evidencePath))
        const record = evidence.recordings.find(row => row.resourceId === transcript.resourceId)
        assert.ok(record)
        assert.equal(record.captionSourceSha256, transcript.captionSourceSha256)
        const digest = rows => createHash('sha256').update(JSON.stringify(rows)).digest('hex')
        assert.equal(digest(transcript.segments), record.publishedSegmentsSha256)
        assert.equal(transcript.qualityAudit.publishedSegmentsSha256, record.publishedSegmentsSha256)
        const original = structuredClone(transcript.segments)
        for (const correction of record.corrections) {
          assert.equal(original[correction.index].text, correction.replacement)
          original[correction.index].text = correction.original
        }
        assert.equal(digest(original), record.originalPublishedSegmentsSha256)
      } else assert.match(transcript.reviewBoundary, /not been fully read/)
    } else if (transcript.kind === 'machine-generated-clip-collection') {
      assert.equal(transcript.audioSha256, null)
      assert.match(transcript.audioManifestSha256, /^[a-f0-9]{64}$/)
      assert.ok(transcript.sourceParts.length > 0)
      for (const part of transcript.sourceParts) assert.match(part.audioSha256, /^[a-f0-9]{64}$/)
    } else assert.match(transcript.audioSha256, /^[a-f0-9]{64}$/)
    assert.match(transcript.researchTranscriptSha256, /^[a-f0-9]{64}$/)
    assert.ok(transcript.segments.length > 0)
    for (const segment of transcript.segments) {
      assert.ok(Number.isFinite(segment.start) && Number.isFinite(segment.end))
      assert.ok(segment.start >= 0 && segment.end >= segment.start)
      assert.ok(segment.end <= transcript.durationSeconds + 1)
      assert.equal(typeof segment.text, 'string')
    }
    const note = notes.find(row => row.resourceId === transcript.resourceId)
    assert.equal(note?.transcript.status, 'available')
    assert.equal(note.transcript.sha256, transcript.researchTranscriptSha256)
  }
  for (const note of notes.filter(row => row.transcript.status === 'available')) assert.ok(ids.has(note.resourceId))
})
test('Ownership publisher playlists reconcile to single show entries without reminder duplicates', () => {
  const coverage = JSON.parse(fs.readFileSync('maintenance/ownershipfm-archive-2026-10-12/coverage.json'))
  assert.equal(coverage.episodes.length, 25)
  const ids = new Set(), urls = new Set()
  for (const episode of coverage.episodes) {
    assert.ok(!ids.has(episode.resourceId)); ids.add(episode.resourceId)
    assert.ok(!urls.has(episode.url)); urls.add(episode.url)
    const row = rows.find(row => row.id === episode.resourceId)
    assert.ok(row && !row.catalogOnly && !row.duplicateOf)
    assert.equal(row.url, episode.url)
    assert.equal(row.type, 'video')
    const note = notes.find(note => note.resourceId === row.id)
    assert.equal(note?.transcript.status, episode.transcriptStatus ?? episode.captionStatus)
    if (episode.transcriptKind === 'machine-generated-transcript') {
      const transcript = transcripts.find(t => t.resourceId === episode.resourceId)
      assert.equal(episode.captionStatus, 'unavailable')
      assert.equal(transcript?.kind, episode.transcriptKind)
      assert.equal(transcript.audioSha256, episode.audioSha256)
      assert.equal(transcript.researchTranscriptSha256, episode.researchTranscriptSha256)
      assert.equal(transcript.segments.length, episode.segmentCount)
      assert.equal(transcript.durationSeconds, episode.durationSeconds)
    }
    if (episode.widerContext) assert.ok(!row.tags.some(tag => tag.startsWith('project:')))
  }
})
test('Radio reminders stay internal and available shows keep their original IDs', () => {
  const reminders = rows.filter(row => /^Ownership Radio #\d+ . announcement$/.test(row.title))
  assert.equal(reminders.length, 32)
  for (const reminder of reminders) {
    assert.equal(reminder.catalogOnly, true)
    const episode = reminder.title.match(/#(\d+)/)[1]
    const show = rows.find(row => row.id === `ownership-radio-${episode}-recording`)
    assert.equal(reminder.supersededBy, show?.id)
    if (show) assert.ok(!show.catalogOnly)
  }
})

test('reading notes preserve source evidence and never advertise nonexistent transcript assets', () => {
  assert.equal(new Set(notes.map(n => n.resourceId)).size, notes.length)
  for (const note of notes) {
    assert.ok(rows.some(row => row.id === note.resourceId))
    assert.ok(note.reviewMethod && note.reviewBoundary && note.checkedAt)
    assert.ok(['available', 'permission-required', 'unavailable', 'not-reviewed'].includes(note.transcript.status))
    if (note.transcript.status === 'available') {
      assert.equal(note.transcript.textUrl, `/api/transcripts/${note.resourceId}`)
      assert.equal(note.transcript.jsonUrl, `/api/transcripts/${note.resourceId}?format=json`)
    } else {
      assert.equal(note.transcript.textUrl, undefined)
      assert.equal(note.transcript.jsonUrl, undefined)
    }
  }
})
