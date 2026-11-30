const skillGroups = [
  {
    number: '01',
    title: 'Frontend & Mobile',
    description: 'Interfaces that remain clear, responsive, and usable across screens.',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'React Native', 'Tailwind CSS', 'Figma'],
  },
  {
    number: '02',
    title: 'Backend & Data',
    description: 'Practical services, structured APIs, and dependable data flows.',
    skills: ['Node.js', 'Express.js', 'REST APIs', 'MongoDB', 'Git', 'GitHub'],
  },
  {
    number: '03',
    title: 'People & Operations',
    description: 'Professional experience in communication, service, and teamwork.',
    skills: ['Customer care', 'Tour operations', 'Tour guiding', 'Problem solving', 'Time management', 'Cross-cultural teamwork'],
  },
]

const Skills = () => {
  return (
    <main className="bg-white">
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Capabilities</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-black sm:text-6xl">A practical, cross-functional skill set.</h1>
          <p className="mt-5 text-lg leading-8 text-black">From interface development to customer-facing operations, I bring technical discipline and a strong understanding of real-world needs.</p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {skillGroups.map((group) => (
            <article key={group.number} className="rounded-xl border border-black/10 bg-white p-7 sm:p-8">
              <p className="text-sm font-black text-black">{group.number}</p>
              <h2 className="mt-5 text-2xl font-black text-black">{group.title}</h2>
              <p className="mt-3 min-h-14 leading-7 text-black">{group.description}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span key={skill} className="rounded-md border border-black/10 px-3 py-1.5 text-sm font-semibold text-black">{skill}</span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 grid gap-6 rounded-xl bg-white p-8 text-black sm:p-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">Strength</p>
            <h2 className="mt-4 text-3xl font-black">Understanding people makes better software.</h2>
          </div>
          <p className="leading-8 text-black">My background in hospitality and tourism strengthens my communication, empathy, attention to detail, and ability to understand what users and clients need.</p>
        </div>
      </section>
    </main>
  )
}

export default Skills