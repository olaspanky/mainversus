"use client"
import Image from 'next/image'
import Layout2 from '@/app/shared/Layout2'
import Home2 from "../../components/Overview"




const Home = () =>{
  return (
    <main className="bg-gray-100 flex flex-col h-[100vh] items-center justify-between lg:p-12 p-3">
      <Home2/>
    </main>
  )
}
export default Home