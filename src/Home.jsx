import './index.css'
import './Home.css'
import Header from "./components/Header"
import Footer from "./components/Footer"

function Home() {

  return (
    <>
        <Header />
        
        <main className='main'>
          <h1 className='title-home'>Página de Inicio</h1>
        </main>

        <Footer />
    </>
  )
}

export default Home
