"""Local-only MK-US25 extraction. Requires Python 3.10+ and PyMuPDF."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import unicodedata

import fitz

SOURCE = 'MK-US25'
COUNT = 612
FILENAME = 'Upatstvo za upotreba - HYUNDAI TUCSON.pdf'


def encode(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + '\n').encode('utf-8')


def sha(data):
    return hashlib.sha256(data).hexdigest()


def inside_git(path):
    return any((p / '.git').exists() for p in (path, *path.parents))


def extract(pdf, output):
    pdf, output = Path(pdf).resolve(), Path(output).resolve()
    if inside_git(output):
        raise ValueError('Output must be outside a Git working tree')
    if pdf.name != FILENAME:
        raise ValueError('Unexpected source filename')
    raw = pdf.read_bytes()
    pages, flagged = [], []
    with fitz.open(stream=raw, filetype='pdf') as doc:
        if doc.needs_pass or doc.page_count != COUNT:
            raise ValueError('Expected an unlocked 612-page PDF')
        labels = bool(doc.get_page_labels())
        for i, page in enumerate(doc, 1):
            text = unicodedata.normalize('NFC', page.get_text('text', sort=False))
            compact = re.sub(r'\s+', '', text)
            cyr = sum('\u0400' <= ch <= '\u052f' for ch in compact)
            reasons = []
            if not compact:
                reasons.append('empty')
            elif len(compact) < 100:
                reasons.append('short')
            if '\ufffd' in text or '\x00' in text or '(cid:' in text:
                reasons.append('encoding_review')
            if len(compact) >= 100 and cyr < 10:
                reasons.append('low_cyrillic_review')
            if reasons:
                flagged.append({'page': i, 'reasons': reasons})
            footer_labels = {m for b in page.get_text('blocks') if b[1] > page.rect.height * .87
                             for m in re.findall(r'(?m)^\s*((?:\d{1,2}|[IИ])-\d{1,3}|F\d{1,2})\s*
    payload = encode({'sourceId': SOURCE, 'filename': FILENAME, 'sha256': sha(raw), 'pages': pages})
    report = {'sourceId': SOURCE, 'market': 'US', 'applicability': 'terminology_only_unverified_for_MK_MY26',
              'pageCount': COUNT, 'pdfSha256': sha(raw), 'jsonSha256': sha(payload),
              'pdfBytes': len(raw), 'jsonBytes': len(payload),
              'nonemptyPages': sum(bool(p['text'].strip()) for p in pages),
              'flaggedPages': flagged, 'visualReviewRequired': True,
              'approvedForImport': False, 'extractor': 'PyMuPDF ' + fitz.VersionBind}
    output.mkdir(parents=True, exist_ok=True)
    names = [output / (SOURCE + '.json'), output / (SOURCE + '.qa.json')]
    if any(p.exists() for p in names):
        raise FileExistsError('Output already exists; use a new private directory')
    created = []
    try:
        for path, data in zip(names, (payload, encode(report))):
            with path.open('xb') as f:
                created.append(path)
                f.write(data)
    except BaseException:
        for path in created:
            path.unlink(missing_ok=True)
        raise
    return report


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('pdf', type=Path)
    p.add_argument('output', type=Path)
    args = p.parse_args()
    report = extract(args.pdf, args.output)
    print(json.dumps(report, ensure_ascii=False))  # hashes and QA metadata only


if __name__ == '__main__':
    main()
, b[4])}
            printed = page.get_label() or None if labels else (next(iter(footer_labels)) if len(footer_labels) == 1 else None)
            pages.append({'page': i, 'printedPage': printed, 'text': text})
    payload = encode({'sourceId': SOURCE, 'filename': FILENAME, 'sha256': sha(raw), 'pages': pages})
    report = {'sourceId': SOURCE, 'market': 'US', 'applicability': 'terminology_only_unverified_for_MK_MY26',
              'pageCount': COUNT, 'pdfSha256': sha(raw), 'jsonSha256': sha(payload),
              'pdfBytes': len(raw), 'jsonBytes': len(payload),
              'nonemptyPages': sum(bool(p['text'].strip()) for p in pages),
              'flaggedPages': flagged, 'visualReviewRequired': True,
              'approvedForImport': False, 'extractor': 'PyMuPDF ' + fitz.VersionBind}
    output.mkdir(parents=True, exist_ok=True)
    names = [output / (SOURCE + '.json'), output / (SOURCE + '.qa.json')]
    if any(p.exists() for p in names):
        raise FileExistsError('Output already exists; use a new private directory')
    created = []
    try:
        for path, data in zip(names, (payload, encode(report))):
            with path.open('xb') as f:
                created.append(path)
                f.write(data)
    except BaseException:
        for path in created:
            path.unlink(missing_ok=True)
        raise
    return report


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('pdf', type=Path)
    p.add_argument('output', type=Path)
    args = p.parse_args()
    report = extract(args.pdf, args.output)
    print(json.dumps(report, ensure_ascii=False))  # hashes and QA metadata only


if __name__ == '__main__':
    main()
