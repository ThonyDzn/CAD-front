import './Login.css'
import './index.css'
import Footer from "./components/Footer"

function Login() {

    return (
        <>
        <main className="login-page main" >
            <section className="login-container">
                <h1>Entrar</h1>
                <form className="login-form"
                    onSubmit={(e) => {
                        e.preventDefault();}}
                        // Implementar lógica de autenticação
                >
                    <label htmlFor="email">Email</label>
                    <input id="email" name="email" type="email" required
                    placeholder="email@email.com"
                    />

                    <label htmlFor="password">Senha</label>
                    <input id="password" name="password" type="password" required
                    placeholder="Senha"
                    />

                    <div className="login-actions">
                        {/* <label className="remember">
                            <input type="checkbox" name="remember" /> Lembrar
                        </label> */}
                        <button type="submit" className="submit">Entrar</button>
                    </div>
                </form>

                <p className="signup-link">
                    Não tem uma conta? <a href="/signup">Cadastrar</a>
                </p>
            </section>
        </main>
        <Footer />
        </>
    );
}

export default Login;