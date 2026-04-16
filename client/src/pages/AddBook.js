import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Alert } from '../components/Common';
import { Button, Card, Input, Select } from '../components/UI';
import { categoryAPI, bookAPI } from '../services/api';
import { ArrowLeft, FileText, ImagePlus, UploadCloud } from 'lucide-react';

const AddBook = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    categoryId: '',
    quantity: 5,
    description: '',
    content: '',
    readLink: '',
    coverImage: '',
  });
  const [coverFile, setCoverFile] = useState(null);
  const [pdfDocument, setPdfDocument] = useState(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await categoryAPI.getCategories();
        setCategories(response.data || []);
      } catch (loadError) {
        setError('Categories load nahi hui. Pehle category create kar lo.');
      }
    };

    loadCategories();
  }, []);

  const previewUrl = useMemo(() => {
    if (coverFile) {
      return URL.createObjectURL(coverFile);
    }

    return formData.coverImage || '';
  }, [coverFile, formData.coverImage]);

  useEffect(() => () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
  }, [previewUrl]);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([key, value]) => payload.append(key, value));
      if (coverFile) {
        payload.append('coverImageFile', coverFile);
      }
      if (pdfDocument) {
        payload.append('pdfFile', pdfDocument);
      }

      await bookAPI.createBook(payload);
      setSuccess('Book successfully add ho gayi. Ab ye catalog aur dashboards mein dikh jayegi.');
      setTimeout(() => navigate('/books'), 1200);
    } catch (submitError) {
      const details = submitError.response?.data?.details;
      setError(Array.isArray(details) && details.length > 0 ? details.join(', ') : submitError.response?.data?.message || 'Book create nahi ho saki');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Teacher Studio</p>
            <h1 className="mt-2 text-4xl font-black text-slate-950 dark:text-white">Add a New Book</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Cover image, readable content, external reader link, aur actual PDF upload sab support hain.
            </p>
          </div>
          <Button variant="secondary" className="inline-flex items-center gap-2" onClick={() => navigate('/books')}>
            <ArrowLeft size={18} />
            Back to Books
          </Button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} />}

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <Card className="rounded-[32px] border-white/60 bg-white/85 shadow-xl shadow-slate-200/70 dark:border-slate-700 dark:bg-slate-900/70">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Title</label>
                  <Input name="title" value={formData.title} onChange={handleChange} placeholder="The Great Library" required />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Author</label>
                  <Input name="author" value={formData.author} onChange={handleChange} placeholder="Author name" required />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">ISBN / Unique Code</label>
                  <Input name="isbn" value={formData.isbn} onChange={handleChange} placeholder="978... or custom code" required />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Category</label>
                  <Select name="categoryId" value={formData.categoryId} onChange={handleChange} required>
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>{category.name}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Quantity</label>
                  <Input type="number" min="1" name="quantity" value={formData.quantity} onChange={handleChange} required />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Cover URL</label>
                  <Input name="coverImage" value={formData.coverImage} onChange={handleChange} placeholder="https://.../cover.jpg" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Reader Link</label>
                  <Input name="readLink" value={formData.readLink} onChange={handleChange} placeholder="https://.../book.pdf or reader link" />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  placeholder="Short description for students and teachers"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Book Content</label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  rows="8"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  placeholder="Yahan readable content, excerpt, ya sample chapter add kar sakte ho."
                />
              </div>

              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50/80 p-5 dark:border-slate-600 dark:bg-slate-800/60">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-200">
                    <UploadCloud size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">Upload cover from your computer</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">PNG, JPG, WebP up to 5MB</p>
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="mt-4 block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-slate-800 dark:text-slate-300"
                  onChange={(event) => setCoverFile(event.target.files?.[0] || null)}
                />
              </div>

              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50/80 p-5 dark:border-slate-600 dark:bg-slate-800/60">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-200">
                    <FileText size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">Upload PDF file</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">Actual PDF reader support up to 20MB</p>
                  </div>
                </div>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="mt-4 block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-slate-800 dark:text-slate-300"
                  onChange={(event) => setPdfDocument(event.target.files?.[0] || null)}
                />
              </div>

              <div className="rounded-[24px] border border-cyan-100 bg-cyan-50/80 p-5 dark:border-cyan-500/20 dark:bg-cyan-500/10">
                <div className="flex items-start gap-3">
                  <ImagePlus className="mt-1 text-cyan-600 dark:text-cyan-300" size={20} />
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">Future-ready digital upload</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Ab aap reader link, directly readable content, aur actual PDF file teenon de sakte ho. Reader page smartly best available source khol dega.
                    </p>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Saving book...' : 'Create Book'}
              </Button>
            </form>
          </Card>

          <Card className="rounded-[32px] border-white/60 bg-slate-950 text-white shadow-2xl shadow-slate-300/40 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm uppercase tracking-[0.34em] text-orange-200">Preview</p>
            <div className="mt-5 overflow-hidden rounded-[28px] bg-gradient-to-br from-orange-400 via-rose-500 to-fuchsia-600">
              <div className="aspect-[2/3] bg-black/20">
                {previewUrl ? (
                  <img src={previewUrl} alt="Cover preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center p-8 text-center text-white/90">
                    <div>
                      <ImagePlus className="mx-auto mb-4" size={48} />
                      <p className="text-lg font-semibold">Cover preview will appear here</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-5 space-y-3">
              <h2 className="text-2xl font-bold">{formData.title || 'Your book title'}</h2>
              <p className="text-slate-300">{formData.author || 'Author name'}</p>
              <p className="rounded-2xl bg-white/10 p-4 text-sm leading-7 text-slate-200">
                {formData.description || 'Description yahan dikhegi. Students ko catalog browse karte waqt strong preview mil jayega.'}
              </p>
              {(formData.content || formData.readLink || pdfDocument) && (
                <p className="rounded-2xl bg-white/10 p-4 text-sm leading-7 text-slate-200">
                  {pdfDocument
                    ? `PDF selected: ${pdfDocument.name}`
                    : formData.readLink
                    ? `Reader source linked: ${formData.readLink}`
                    : formData.content.slice(0, 220)}
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default AddBook;
