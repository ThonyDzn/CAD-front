'use client';

import "../files/files.css";
import "./norm_files.css";
import { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import { useRouter } from 'next/navigation';

export default function NormFiles() {
  const { user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [normFiles, setNormFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    loadNormFiles();
  }, [user, router]);

  async function loadNormFiles() {
    try {
      setLoading(true);
      const res = await apiFetch('/norm-files?limit=100');
      if (res.ok) {
        const data = await res.json();
        setNormFiles(data.normFiles || data);
      }
    } catch {
      setError('Erro ao carregar normas');
    } finally {
      setLoading(false);
    }
  }

  function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setUploadError('');
  }

  function clearFile() {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!selectedFile) {
      setUploadError('Selecione um arquivo');
      return;
    }
    if (!title.trim() || !category.trim()) {
      setUploadError('Título e categoria são obrigatórios');
      return;
    }

    setUploadError('');
    setUploadSuccess('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', title);
      formData.append('category', category);
      if (description) formData.append('description', description);

      const res = await apiFetch('/norm-files/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Erro ao enviar arquivo');

      setUploadSuccess(`Norma "${data.normFile?.title || title}" enviada com sucesso`);
      setTitle('');
      setCategory('');
      setDescription('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadNormFiles();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function toggleAtivo(id) {
    try {
      const res = await apiFetch(`/norm-files/${id}/toggle-ativo`, { method: 'PATCH' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Erro ao alterar status');
      }
      setNormFiles(prev => prev.map(n => n.id === id ? { ...n, ativo: !n.ativo } : n));
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteNormFile(id) {
    try {
      const res = await apiFetch(`/norm-files/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Erro ao deletar norma');
      }
      setNormFiles(normFiles.filter(n => n.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  if (!user) return null;

  return (
    <main className="main norm-files-page">
      <h1 className="title-norm-files">Normas</h1>

      <section className="upload-section">
        <h2>Enviar Arquivo de Norma</h2>
        {uploadError && <p className="admin-error">{uploadError}</p>}
        {uploadSuccess && <p className="admin-success">{uploadSuccess}</p>}
        <form className="upload-form" onSubmit={handleSubmit}>
          <input
            type="file"
            ref={fileInputRef}
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            style={{ display: 'none' }}
            onChange={handleFileSelect}
          />
          <div className="file-select-row">
            <button
              type="button"
              className="upload-btn"
              onClick={() => fileInputRef.current.click()}
            >
              Selecionar arquivo
            </button>
            {selectedFile && (
              <span className="selected-file">
                {selectedFile.name}
                <button type="button" className="clear-file-btn" onClick={clearFile}>×</button>
              </span>
            )}
          </div>
          <input
            type="text"
            placeholder="Título *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="text"
            placeholder="Categoria * (ex: NBR, ASTM)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <input
            type="text"
            placeholder="Descrição (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit" className="submit-btn" disabled={uploading}>
            {uploading ? 'Enviando...' : 'Enviar'}
          </button>
        </form>
      </section>

      {error && <p className="admin-error">{error}</p>}

      <section className="list-section">
        <h2>Normas Cadastradas</h2>
        {loading ? (
          <p>Carregando...</p>
        ) : normFiles.length === 0 ? (
          <p className="empty-msg">Nenhuma norma cadastrada.</p>
        ) : (
          <ul className="items-list">
            {normFiles.map(norm => (
              <li key={norm.id} className="item-card">
                <div className="item-info">
                  <p className="item-name">{norm.title} <span className="item-category">({norm.category})</span></p>
                  {norm.originalName && <p><strong>Arquivo:</strong> {norm.originalName}</p>}
                  {norm.fileSize && <p><strong>Tamanho:</strong> {formatSize(norm.fileSize)}</p>}
                  {norm.description && <p><strong>Descrição:</strong> {norm.description}</p>}
                  <p><strong>Status:</strong> {norm.ativo ? 'Ativo' : 'Inativo'}</p>
                  <p><strong>Enviado em:</strong> {formatDate(norm.createdAt)}</p>
                </div>
                <div className="item-actions">
                  <button className="toggle-btn" onClick={() => toggleAtivo(norm.id)}>
                    {norm.ativo ? 'Desativar' : 'Ativar'}
                  </button>
                  <button className="delete-btn" onClick={() => deleteNormFile(norm.id)}>
                    Remover
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
