import { Link } from 'react-router-dom'


const About = () => {
  return (
    <main className="bg-white">
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">About me</p>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-black sm:text-5xl">
              Technology, hospitality, and people-first problem solving.
            </h1>
          </div>
          <div className="space-y-6 text-lg leading-8 text-black">
            <p>I am Asifiwe Ben Bosco, a software development graduate and tourism and destination management specialist based in Kigali, Rwanda.</p>
            <p>My work combines full-stack development skills with experience in customer care, tour operations, and community-based tourism. That combination helps me approach software from both a technical and human perspective.</p>
            <p>I am focused on React, React Native, Node.js, Express.js, REST APIs, MongoDB, and accessible user-centered interfaces.</p>
          </div>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-xl border border-black/10 bg-white sm:grid-cols-3">
          {[
            ['12 months', 'Software development training'],
            ['React & React Native', 'Responsive web and mobile development'],
            ['Tourism & hospitality', 'Guest service and community tourism experience'],
          ].map(([value, label]) => (
            <div key={label} className="bg-white px-7 py-9">
              <p className="text-2xl font-black text-black">{value}</p>
              <p className="mt-2 text-sm leading-6 text-black">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          <article className="rounded-xl bg-white p-8 text-black sm:p-10">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">Current focus</p>
            <h2 className="mt-4 text-3xl font-bold">Building useful digital products</h2>
            <p className="mt-5 leading-7 text-black">I am collaborating on a full-stack community hub that connects people with local services, using React, Tailwind CSS, Node.js, Express.js, and MongoDB.</p>
          </article>
          <article className="rounded-xl border border-black/10 p-8 sm:p-10">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">How I work</p>
            <h2 className="mt-4 text-3xl font-bold text-black">Clear, collaborative, dependable</h2>
            <p className="mt-5 leading-7 text-black">I value clear communication, thoughtful design, practical implementation, and reliable delivery. I work independently or with multidisciplinary teams.</p>
            <Link to="/contact" className="mt-7 inline-block font-bold text-black hover:text-black">Let&apos;s work together →</Link>
          </article>
        </div>
      </section>
    </main>
  )
};

export default About;