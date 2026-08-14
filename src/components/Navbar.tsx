import { Link } from 'react-router-dom'

const Navbar = () => {
  return (
    <>
        <nav className='bg-sky-900 p-4'>
            <div className="container mx-auto">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className='text-2xl text-white'>LinkTree</h2>
                    </div>
                    <div>
                        <Link to={'/signin'} className='p-2 rounded-xl bg-amber-400 mx-4'>Sign In</Link>
                        <Link to={'/signup'} className='p-2 rounded-xl bg-amber-400 mx-4'>Sign In</Link>
                    </div>
                </div>
            </div>
        </nav>
    
    </>
  )
}

export default Navbar