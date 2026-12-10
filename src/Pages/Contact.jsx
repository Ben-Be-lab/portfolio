import { useState } from 'react'

const API_BASE_URL = (import.meta.env.VITE_CONTACT_API_URL || 'https://portfolio-roux.onrender.com').replace(/\/+$/, '')
const API_URL = `${API_BASE_URL}/api/contact`

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState('')

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus('sending')

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await response.json()

      if (response.ok && data.success) {
        if (data.emailSent) {
          setStatus('success')
          setFormData({ name: '', email: '', subject: '', message: '' })
        } else {
          setStatus('email-failed')
        }
      } else {
        setStatus(data.error || 'Unable to send your message.')
      }
    } catch (error) {
      console.error('Contact form error:', error)
      setStatus('The server is unavailable. Please try again later.')
    }
  }

  return (
    <main className="bg-white text-black">
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Contact</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">Let&apos;s build something useful.</h1>
          <p className="mt-5 text-lg leading-8 text-black">Available for software development roles, freelance projects, and professional collaborations.</p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
          <aside className="rounded-xl border border-black/10 bg-white p-7 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">Direct contact</p>
            <a href="mailto:benasifiwe5@gmail.com" className="mt-5 block break-all text-lg font-bold text-black hover:text-black">benasifiwe5@gmail.com</a>
            <p className="mt-6 text-black">Kigali, Rwanda</p>
            <div className="mt-8 flex gap-3 border-t border-black/10 pt-6">
              <a href="https://github.com/Ben-Be-lab" target="_blank" rel="noreferrer" className="rounded-md border border-black/10 px-4 py-2 text-sm font-bold text-black hover:border-orange-500 hover:text-black">GitHub</a>
              <a href="https://www.linkedin.com/in/asifiwe-ben-bosco-a816a5367/" target="_blank" rel="noreferrer" className="rounded-md border border-black/10 px-4 py-2 text-sm font-bold text-black hover:border-orange-500 hover:text-black">LinkedIn</a>
            </div>
          </aside>

          <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-black/10 bg-white p-7 sm:p-8">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="text-xs font-semibold uppercase tracking-wider text-black">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  autoComplete="name"
                  className="w-full rounded-xl border border-black/10 bg-white p-3 text-sm text-black outline-none transition-colors focus:border-orange-500"
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="contact-email" className="text-xs font-semibold uppercase tracking-wider text-black">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  maxLength={254}
                  autoComplete="email"
                  className="w-full rounded-xl border border-black/10 bg-white p-3 text-sm text-black outline-none transition-colors focus:border-orange-500"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-subject" className="text-xs font-semibold uppercase tracking-wider text-black">Subject</label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                maxLength={150}
                className="w-full rounded-xl border border-black/10 bg-white p-3 text-sm text-black outline-none transition-colors focus:border-orange-500"
                placeholder="Project Collaboration"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-message" className="text-xs font-semibold uppercase tracking-wider text-black">Message</label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows="5"
                maxLength={5000}
                className="w-full resize-none rounded-xl border border-black/10 bg-white p-3 text-sm text-black outline-none transition-colors focus:border-orange-500"
                placeholder="Tell me about your ideas..."
              />
            </div>

            <button
              type="submit"
              disabled={status === 'sending'}
              className="w-full rounded-xl bg-orange-500 px-5 py-4 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'sending' ? 'Sending...' : status === 'success' ? 'Message sent successfully' : 'Send message'}
            </button>
            {status && (
              <p
                role={status === 'success' || status === 'sending' ? 'status' : 'alert'}
                aria-live="polite"
                className={`text-sm ${status === 'success' ? 'text-orange-600' : 'text-black'}`}
              >
                {status === 'sending' ? 'Sending your message…' : status === 'success' ? 'Your message was sent. Thank you for reaching out.' : status === 'email-failed' ? 'Your message was saved, but the email could not be delivered. Please contact me directly by email.' : status}
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  )
}

export default Contact