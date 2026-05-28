'use client';

import "./files.css";
import { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import { useRouter } from 'next/navigation';

export default function Files() {
  const { user } = useAuth();
  const router = useRouter();
  const dxfInputRef = useRef(null);
  const reportInputRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // DXF upload state
  const [dxfFile, setDxfFile] = useState(null);
  const [dxfDescription, setDxfDescription] = useState('');
  const [dxfUploading, setDxfUploading] = useState(false);
  const [dxfError, setDxfError] = useState('');
  const [dxfSuccess, setDxfSuccess] = useState('');

  // Report upload state
  const [reportFile, setReportFile] = useState(null);
  const [reportTitle, setReportTitle] = useState('');
  const [reportFileId, setReportFileId] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [reportUploading, setReportUploading] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    loadData();
  }, [user, router]);

  async function loadData() {
    try {
      setLoading(true);
      const [filesRes, reportsRes] = await Promise.all([
        apiFetch('/files?limit=100'),
        apiFetch('/reports'),
      ]);

      if (filesRes.ok) {
        const filesData = await filesRes.json();
        setFiles(filesData.files || filesData);
      }

      if (reportsRes.ok) {
        const reportsData = await reportsRes.json();
        setReports(reportsData.reports || []);
      }
    } catch {
      setError('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }

  // DXF handlers
  function handleDxfSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    setDxfFile(file);
    setDxfError('');
  }

  function clearDxf() {
    setDxfFile(null);
    setDxfDescription('');
    if (dxfInputRef.current) dxfInputRef.current.value = '';
  }

  async function handleDxfSubmit(e) {
    e.preventDefault();
    if (!dxfFile) {
      setDxfError('Selecione um arquivo');
      return;
    }

    setDxfError('');
    setDxfSuccess('');
    setDxfUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', dxfFile);
      if (dxfDescription) formData.append('description', dxfDescription);

      const res = await apiFetch('/files/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Erro ao enviar arquivo');

      setDxfSuccess(`Arquivo "${data.file.originalName}" enviado com sucesso`);
      clearDxf();
      loadData();
    } catch (err) {
      setDxfError(err.message);
    } finally {
      setDxfUploading(false);
    }
  }

  // Report handlers
  function handleReportSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    setReportFile(file);
    setReportError('');
  }

  function clearReport() {
    setReportFile(null);
    setReportTitle('');
    setReportFileId('');
    setReportDescription('');
    if (reportInputRef.current) reportInputRef.current.value = '';
  }

  async function handleReportSubmit(e) {
    e.preventDefault();
    if (!reportFile) {
      setReportError('Selecione um arquivo');
      return;
    }
    if (!reportTitle.trim() || !reportFileId.trim()) {
      setReportError('Título e ID do arquivo são obrigatórios');
      return;
    }

    setReportError('');
    setReportSuccess('');
    setReportUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', reportFile);
      formData.append('title', reportTitle);
      formData.append('fileId', reportFileId);
      if (reportDescription) formData.append('description', reportDescription);

      const res = await apiFetch('/reports', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Erro ao enviar relatório');

      setReportSuccess(`Relatório "${reportTitle}" enviado com sucesso`);
      clearReport();
      setShowReportForm(false);
      loadData();
    } catch (err) {
      setReportError(err.message);
    } finally {
      setReportUploading(false);
    }
  }

  async function deleteFile(id) {
    try {
      const res = await apiFetch(`/files/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Erro ao deletar arquivo');
      }
      setFiles(files.filter(f => f.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteReport(id) {
    try {
      const res = await apiFetch(`/reports/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Erro ao deletar relatório');
      }
      setReports(reports.filter(r => r.id !== id));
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
    <main className="main files-page">
      <h1 className="title-files">Arquivos</h1>

      {/* DXF Upload */}
      <section className="upload-section">
        <h2>Enviar Arquivo DXF</h2>
        {dxfError && <p className="admin-error">{dxfError}</p>}
        {dxfSuccess && <p className="admin-success">{dxfSuccess}</p>}
        <form className="upload-form" onSubmit={handleDxfSubmit}>
          <input
            type="file"
            ref={dxfInputRef}
            accept=".dxf"
            style={{ display: 'none' }}
            onChange={handleDxfSelect}
          />
          <div className="file-select-row">
            <button
              type="button"
              className="upload-btn"
              onClick={() => dxfInputRef.current.click()}
            >
              Selecionar arquivo .dxf
            </button>
            {dxfFile && (
              <span className="selected-file">
                {dxfFile.name}
                <button type="button" className="clear-file-btn" onClick={clearDxf}>&times;</button>
              </span>
            )}
          </div>
          <input
            type="text"
            placeholder="Descrição (opcional)"
            value={dxfDescription}
            onChange={(e) => setDxfDescription(e.target.value)}
          />
          <button type="submit" className="submit-btn" disabled={dxfUploading}>
            {dxfUploading ? 'Enviando...' : 'Enviar'}
          </button>
        </form>
      </section>

      {error && <p className="admin-error">{error}</p>}

      {/* Files List */}
      <section className="list-section">
        <h2 className="file-title">Arquivos Enviados</h2>
        {loading ? (
          <p>Carregando...</p>
        ) : files.length === 0 ? (
          <p className="empty-msg">Nenhum arquivo enviado.</p>
        ) : (
          <ul className="items-list">
            {files.map(file => (
              <li key={file.id} className="item-card">
                <div className="item-info">
                  <p className="item-name">{file.originalName}</p>
                  <p><strong>Tamanho:</strong> {formatSize(file.fileSize)}</p>
                  {file.description && <p><strong>Descrição:</strong> {file.description}</p>}
                  <p><strong>Enviado em:</strong> {formatDate(file.createdAt)}</p>
                </div>
                <button className="delete-btn" onClick={() => deleteFile(file.id)}>
                  Remover
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Reports List */}
      <section className="list-section">
        <div className="section-header">
          <h2>Relatórios Gerados</h2>
          <button
            className="dropdown-toggle-btn"
            onClick={() => setShowReportForm(!showReportForm)}
          >
            {showReportForm ? 'Fechar' : 'Enviar Relatório'}
          </button>
        </div>

        {showReportForm && (
          <div className="report-form-dropdown">
            {reportError && <p className="admin-error">{reportError}</p>}
            {reportSuccess && <p className="admin-success">{reportSuccess}</p>}
            <form className="upload-form" onSubmit={handleReportSubmit}>
              <input
                type="file"
                ref={reportInputRef}
                style={{ display: 'none' }}
                onChange={handleReportSelect}
              />
              <div className="file-select-row">
                <button
                  type="button"
                  className="upload-btn"
                  onClick={() => reportInputRef.current.click()}
                >
                  Selecionar arquivo
                </button>
                {reportFile && (
                  <span className="selected-file">
                    {reportFile.name}
                    <button type="button" className="clear-file-btn" onClick={clearReport}>&times;</button>
                  </span>
                )}
              </div>
              <input
                type="text"
                placeholder="Título *"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
              />
              <select
                value={reportFileId}
                onChange={(e) => setReportFileId(e.target.value)}
              >
                <option value="">Selecionar projeto *</option>
                {files.map(file => (
                  <option key={file.id} value={file.id}>
                    {file.originalName} (ID: {file.id})
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Descrição (opcional)"
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
              />
              <button type="submit" className="submit-btn" disabled={reportUploading}>
                {reportUploading ? 'Enviando...' : 'Enviar'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <p>Carregando...</p>
        ) : reports.length === 0 ? (
          <p className="empty-msg">Nenhum relatório gerado.</p>
        ) : (
          <ul className="items-list">
            {reports.map(report => (
              <li key={report.id} className="item-card">
                <div className="item-info">
                  <p className="item-name">{report.title || `Relatório #${report.id}`} {report.fileType && `(${report.fileType})`}</p>
                  <p><strong>Status:</strong> {report.status || '-'}</p>
                  {report.confianca && <p><strong>Confiança:</strong> {report.confianca}</p>}
                  {report.numInconsistencias != null && <p><strong>Inconsistências:</strong> {report.numInconsistencias}</p>}
                  <p><strong>Criado em:</strong> {formatDate(report.createdAt)}</p>
                </div>
                <button className="delete-btn" onClick={() => deleteReport(report.id)}>
                  Remover
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}