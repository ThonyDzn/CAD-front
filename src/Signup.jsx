import './Signup.css'
import './index.css'
import Footer from "./components/Footer"

function Signup() {
    return (
        <>
            <main className="signup-page main">
                <section className="signup-container">
                    <h1>Cadastrar</h1>
                    <form
                        className="signup-form"
                        onSubmit={(e) => {
                            e.preventDefault();
                            // Implementar lógica de cadastro
                        }}
                    >
                        <label htmlFor="name">Nome</label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            required
                            placeholder="Seu nome"
                        />

                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            placeholder="email@email.com"
                        />

                        <label htmlFor="password">Senha</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            placeholder="Senha"
                        />

                        <label htmlFor="confirmPassword">Confirmar senha</label>
                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            required
                            placeholder="Confirme sua senha"
                        />

                        <div className="signup-actions">
                            <button type="submit" className="submit">Cadastrar</button>
                        </div>
                    </form>

                    <p className="login-link">
                        Já tem uma conta? <a href="/login">Entrar</a>
                    </p>
                </section>
            </main>
            <Footer />
        </>
    );
}

export default Signup;