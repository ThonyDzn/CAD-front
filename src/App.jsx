import Header from "./components/Header"
import Footer from "./components/Footer"
import Login from "./Login"

function App() {

  return (
    <>
      <div className="app">
        <Header />
        
        <main className="content">
          <Login />
        </main>

        <Footer />
      </div>
    </>
  )
}

export default App
