import React, { useMemo, useState } from 'react'
import house from '../assets/icons/house.svg'
import user from '../assets/icons/user.svg'
import stats from '../assets/icons/stats.svg'
import Rooms from '../pages/Rooms'
import Users from '../pages/Users'
import Stats from '../pages/Stats'
const Layout = () => {
  const [page, setPage] = useState(0)



  const renderPage = useMemo(() => {
    switch (page) {
      case 0:
        return <Rooms />

      case 2:
        return <Stats />
      default:
        return <Rooms />
    }
  }, [page])

  return (
    <div className='h-full w-full flex bg-amber-200 '>
      <div className='w-[70px] h-full flex flex-col items-center justify-center gap-8 p-2'>
        <img onClick={() => setPage(0)} className={`cursor-pointer rounded-2xl hover:bg-amber-700 ${page == 0 ? "bg-amber-500" : ""}`} src={house} alt="" />
        <img onClick={() => setPage(2)} className={`cursor-pointer rounded-2xl hover:bg-amber-700 ${page == 2 ? "bg-amber-500" : ""}`} src={stats} alt="" />

      </div>
      <div className='w-full h-full'>

        {renderPage}
      </div>


    </div>
  )
}

export default Layout