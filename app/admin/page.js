'use client';

import "./admin.css";
import { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import { useRouter } from 'next/navigation';

export default function Admin() {
    const { user } = useAuth();
    const router = useRouter();

    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [newName, setNewName] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [createSuccess, setCreateSuccess] = useState('');

    useEffect(() => {
        if (!user) {
            router.push('/login');
            return;
        }
        if (!user.isAdmin) {
            router.push('/');
            return;
        }
        fetchUsers();
    }, [user, router]);

    async function fetchUsers() {
        try {
            setLoading(true);
            const res = await apiFetch('/users/list?limit=100');
            if (!res.ok) throw new Error('Erro ao carregar usuários');
            const data = await res.json();
            setUsers(data.users || data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleCreate(e) {
        e.preventDefault();
        setCreateError('');
        setCreateSuccess('');
        setCreating(true);

        try {
            const res = await apiFetch('/users/register', {
                method: 'POST',
                body: JSON.stringify({ name: newName, email: newEmail, password: newPassword }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Erro ao criar usuário');

            setCreateSuccess(`Usuário "${data.user?.name || newName}" criado com sucesso`);
            setNewName('');
            setNewEmail('');
            setNewPassword('');
            fetchUsers();
        } catch (err) {
            setCreateError(err.message);
        } finally {
            setCreating(false);
        }
    }

    async function toggleAdmin(userId) {
        const current = users.find(u => u.id === userId);
        if (!current) return;
        const newIsAdmin = !current.isAdmin;

        try {
            const res = await apiFetch(`/users/update/${userId}`, {
                method: 'PATCH',
                body: JSON.stringify({ isAdmin: newIsAdmin }),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.message || 'Erro ao atualizar usuário');
                return;
            }

            setUsers(prev => prev.map(u => u.id === userId ? { ...u, isAdmin: newIsAdmin } : u));
            setSelectedUser(prev => prev ? { ...prev, isAdmin: newIsAdmin } : null);
        } catch (err) {
            setError(err.message || 'Erro de conexão');
        }
    }

    async function deleteUser(targetUser) {
        if (targetUser.isAdmin) return;
        try {
            const res = await apiFetch(`/users/delete/${targetUser.id}`, {
                method: 'DELETE',
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Erro ao deletar usuário');
            }

            setUsers(users.filter(u => u.id !== targetUser.id));
            setSelectedUser(null);
        } catch (err) {
            setError(err.message);
        }
    }

    if (!user || !user.isAdmin) return null;

    return (
        <main className='main'>
            <h1 className='title-adm'>Painel de Administração</h1>

            <section className='create-user-section'>
                <h2>Criar Novo Usuário</h2>
                {createError && <p className='admin-error'>{createError}</p>}
                {createSuccess && <p className='admin-success'>{createSuccess}</p>}
                <form className='create-user-form' onSubmit={handleCreate}>
                    <input
                        type='text'
                        placeholder='Nome'
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                    />
                    <input
                        type='email'
                        placeholder='Email'
                        required
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                    />
                    <input
                        type='password'
                        placeholder='Senha'
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button type='submit' disabled={creating}>
                        {creating ? 'Criando...' : 'Criar Usuário'}
                    </button>
                </form>
            </section>

            {error && <p className='admin-error'>{error}</p>}

            <div className='user-dashboard'>
                {loading ? (
                    <p>Carregando...</p>
                ) : (
                    <ul className='users'>
                        {users.map(u => (
                            <li
                                key={u.id}
                                className='users-item'
                                onClick={() => setSelectedUser(u)}
                            >
                                <div className='user-info'>
                                    <p><strong>Nome:</strong> {u.name}</p>
                                    <p><strong>Email:</strong> {u.email}</p>
                                    <p><strong>Admin:</strong> {u.isAdmin ? 'Sim' : 'Não'}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {selectedUser && (
                <div
                    className="modal-overlay"
                    onClick={() => setSelectedUser(null)}
                >
                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>{selectedUser.name}</h2>
                        <p>{selectedUser.email}</p>
                        <p><strong>Admin:</strong> {selectedUser.isAdmin ? 'Sim' : 'Não'}</p>

                        <div className="dropdown-menu">
                            <button onClick={() => toggleAdmin(selectedUser.id)}>
                                {selectedUser.isAdmin ? 'Remover Admin' : 'Tornar Admin'}
                            </button>

                            {!selectedUser.isAdmin && (
                                <button onClick={() => deleteUser(selectedUser)}>
                                    Remover Usuário
                                </button>
                            )}

                            <button onClick={() => setSelectedUser(null)}>
                                Fechar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}