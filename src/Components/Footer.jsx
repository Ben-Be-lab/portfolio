const Footer = () => {
  return (
    <footer className="border-t border-black/10 bg-white px-5 py-10 text-black">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <p className="text-sm text-black">© 2026 Asifiwe Ben Bosco. Built with React & Tailwind CSS.</p>
        <div className="flex gap-6 text-sm font-semibold text-black">
          <a href="https://github.com/Ben-Be-lab" target="_blank" rel="noreferrer" className="transition hover:text-black">GitHub</a>
          <a href="https://www.linkedin.com/in/asifiwe-ben-bosco-a816a5367/" target="_blank" rel="noreferrer" className="transition hover:text-black">LinkedIn</a>
          <a href="mailto:benasifiwe5@gmail.com" className="transition hover:text-black">Email</a>
        </div>
      </div>
    </footer>
  )
}

export default Footer