'use client';

import "./globals.css";
import "./dashboard.css";
import { useState, useEffect } from 'react';
import { apiFetch } from './lib/api';
import { useAuth } from './lib/auth-context';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const [files, setFiles] = useState([]);
  const [normFiles, setNormFiles] = useState([]);
  const [reports, setReports] = useState([]);
  const [counts, setCounts] = useState({ files: 0, normFiles: 0, reports: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    loadDashboard();
  }, [user, router]);

  async function loadDashboard() {
    try {
      setLoading(true);
      const [filesRes, normRes, reportsRes] = await Promise.all([
        apiFetch('/files?limit=100'),
        apiFetch('/norm-files?limit=100'),
        apiFetch('/reports?limit=100'),
      ]);

      if (filesRes.ok) {
        const data = await filesRes.json();
        const all = data.files || data;
        setFiles(all);
        setCounts(prev => ({ ...prev, files: data.pagination?.total || all.length }));
      }
      if (normRes.ok) {
        const data = await normRes.json();
        const all = data.normFiles || data;
        setNormFiles(all);
        setCounts(prev => ({ ...prev, normFiles: data.pagination?.total || all.length }));
      }
      if (reportsRes.ok) {
        const data = await reportsRes.json();
        const all = data.reports || [];
        setReports(all);
        setCounts(prev => ({ ...prev, reports: data.pagination?.total || all.length }));
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  if (!user) return null;

  return (
    <main className="main dashboard-page">
      <h1 className="dashboard-title">Painel</h1>

      {/* Count Cards */}
      <div className="dashboard-counts">
        <div className="count-card">
          <span className="count-number">{counts.files}</span>
          <span className="count-label">Arquivos DXF</span>
        </div>
        <div className="count-card">
          <span className="count-number">{counts.normFiles}</span>
          <span className="count-label">Normas</span>
        </div>
        <div className="count-card">
          <span className="count-number">{counts.reports}</span>
          <span className="count-label">Relatórios</span>
        </div>
      </div>

      {/* Recent Lists */}
      <div className="dashboard-lists">
        <section className="dashboard-section">
          <h2>Arquivos Recentes</h2>
          {loading ? (
            <p>Carregando...</p>
          ) : files.length === 0 ? (
            <p className="empty-msg">Nenhum arquivo.</p>
          ) : (
            <ul className="dashboard-items">
              {files.slice(0, 2).map(file => (
                <li key={file.id} className="dashboard-item">
                  <span className="item-title">{file.originalName}</span>
                  <span className="item-date">{formatDate(file.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dashboard-section">
          <h2>Relatórios Recentes</h2>
          {loading ? (
            <p>Carregando...</p>
          ) : reports.length === 0 ? (
            <p className="empty-msg">Nenhum relatório.</p>
          ) : (
            <ul className="dashboard-items">
              {reports.slice(0, 2).map(report => (
                <li key={report.id} className="dashboard-item">
                  <span className="item-title">
                    {report.title || `Relatório #${report.id}`}
                    {report.fileType && ` (${report.fileType})`}
                  </span>
                  <span className="item-date">{formatDate(report.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
