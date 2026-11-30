import { Link } from 'react-router-dom'



const Text = () => {
  return (
    <section className="relative overflow-hidden bg-white text-black">
      <div className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-10">
        <div className="max-w-2xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.16em] text-orange-600">
            Software developer · Kigali, Rwanda
          </p>
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Asifiwe Ben <span className="text-black">Bosco.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-black sm:text-xl">
            Software developer building practical, responsive web experiences with React, Node.js, REST APIs, and MongoDB.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/portfolio" className="rounded-md bg-orange-500 px-6 py-3.5 text-sm font-bold text-white hover:bg-orange-600 transition hover:bg-orange-500">
              Explore projects
            </Link>
            <Link to="/contact" className="rounded-md border border-orange-300/20 px-6 py-3.5 text-sm font-bold text-black transition hover:border-orange-300/50 hover:bg-white/5">
              Contact me
            </Link>
            <a href="/Curriculum%20Vitae" download className="rounded-md px-4 py-3.5 text-sm font-bold text-black underline decoration-orange-300 underline-offset-4 transition hover:text-black">
              Download CV
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:mr-0">
          <div className="relative overflow-hidden rounded-[2rem] bg-orange-100 p-3">
            <img
              src="/my-photo.png"
              alt="Asifiwe Ben Bosco"
              className="aspect-[4/5] w-full rounded-[1.35rem] object-cover object-center"
            />
          </div>
          <div className="absolute -bottom-5 -left-3 border-l-4 border-l-orange-500 bg-white px-5 py-4 text-black shadow-2xl sm:-left-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-black">Based in</p>
            <p className="mt-1 font-bold">Kigali, Rwanda</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Text