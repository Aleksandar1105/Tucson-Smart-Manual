import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import fitz
from extract_mk_us25 import extract, sha, COUNT, FILENAME


class ExtractionTests(unittest.TestCase):
    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.base = Path(self.tmp.name)
        self.pdf = self.base / FILENAME

    def make_pdf(self, n):
        with fitz.open() as doc:
            for i in range(n):
                page = doc.new_page()
                if i == 0:
                    page.insert_text((30, 40), 'Synthetic test page')
            doc.save(self.pdf)

    def test_page_order_hashes_quality_and_no_overwrite(self):
        self.make_pdf(COUNT)
        out = self.base / 'out'
        report = extract(self.pdf, out)
        data = (out / 'MK-US25.json').read_bytes()
        doc = json.loads(data)
        self.assertEqual([p['page'] for p in doc['pages']], list(range(1, COUNT+1)))
        self.assertEqual(doc['sha256'], sha(self.pdf.read_bytes()))
        self.assertEqual(report['jsonSha256'], sha(data))
        self.assertEqual(report['nonemptyPages'], 1)
        self.assertEqual(len(report['flaggedPages']), COUNT)
        self.assertFalse(report['approvedForImport'])
        self.assertIsNone(doc['pages'][0]['printedPage'])
        with self.assertRaises(FileExistsError):
            extract(self.pdf, out)
        self.assertEqual((out / 'MK-US25.json').read_bytes(), data)

    def test_wrong_page_count(self):
        self.make_pdf(1)
        with self.assertRaises(ValueError):
            extract(self.pdf, self.base / 'out')
        self.assertFalse((self.base / 'out').exists())

    def test_git_output_rejected(self):
        (self.base / '.git').mkdir()
        with self.assertRaises(ValueError):
            extract(self.pdf, self.base / 'out')

    def test_wrong_filename(self):
        with self.assertRaises(ValueError):
            extract(self.base / 'other.pdf', self.base / 'out')


if __name__ == '__main__':
    unittest.main()
