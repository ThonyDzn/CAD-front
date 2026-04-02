'use client';

import "./admin.css";
import { useState } from 'react';
import Image from 'next/image';

export default function Admin() {
    const [users, setUsers] = useState([
        { id: 1, name: 'João Silva', email: 'joao@example.com', permission: 'user' },
        { id: 2, name: 'Maria Santos', email: 'maria@example.com', permission: 'admin' },
        { id: 3, name: 'Pedro Oliveira', email: 'pedro@example.com', permission: 'moderator' },
        { id: 4, name: 'Ana Costa', email: 'ana@example.com', permission: 'user' },
        { id: 5, name: 'Ana Costa', email: 'ana@example.com', permission: 'user' },
        { id: 6, name: 'Ana Costa', email: 'ana@example.com', permission: 'user' },
        { id: 7, name: 'Ana Costa', email: 'ana@example.com', permission: 'user' },
    ]);

    const [selectedUser, setSelectedUser] = useState(null);

    const changePermission = (id, newPerm) => {
        setUsers(users.map(u => u.id === id ? { ...u, permission: newPerm } : u));

        setSelectedUser(prev => ({
            ...prev,
            permission: newPerm
        }));
    };

    const removeUser = (id) => {
        setUsers(users.filter(u => u.id !== id));
        setSelectedUser(null);
    };

    return (
        <main className='main'>
            <h1 className='title-adm'>Painel de Administração</h1>

            <div className='user-dashboard'>
                <ul className='users'>
                    {users.map(user => (
                        <li
                            key={user.id}
                            className='users-item'
                            onClick={() => setSelectedUser(user)}
                        >
                            <Image src="/default-avatar.jfif" alt="Avatar" width={50} height={50} />

                            <div className='user-info'>
                                <p><strong>Nome:</strong> {user.name}</p>
                                <p><strong>Email:</strong> {user.email}</p>
                                <p><strong>Permissão:</strong> {user.permission}</p>
                            </div>
                        </li>
                    ))}
                </ul>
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
                        <Image src="/default-avatar.jfif" alt="Avatar" width={50} height={50} />
                        <h2>{selectedUser.name}</h2>
                        <p>{selectedUser.email}</p>

                        <div className="dropdown-menu">
                            <label>
                                Alterar Permissão:
                                <select
                                    value={selectedUser.permission}
                                    onChange={(e) =>
                                    changePermission(selectedUser.id, e.target.value)
                                }
                            >
                                <option value='user'>Usuário</option>
                                <option value='moderator'>Moderador</option>
                                <option value='admin'>Administrador</option>
                            </select>
                        </label>

                        <button onClick={() => removeUser(selectedUser.id)}>
                            Remover Usuário
                        </button>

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