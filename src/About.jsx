import './index.css'
import './About.css'
import Header from "./components/Header"
import Footer from "./components/Footer"

function Home() {

  return (
    <>
        <Header />
        
        <main className='main'>
          <h1 className='title-about'>Sobre nós yay</h1>
        </main>

        <Footer />
    </>
  )
}

export default Home
