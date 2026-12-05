'use client'

import { useState } from 'react'

/**
 * A ten-second version of Plak. A new date has to find its place in a ranked list of seven.
 * Each answer halves the range (binary-search insertion), so it never takes more than three
 * questions. The list on the right dims the ranks each answer rules out.
 */

const LIST = [
  { name: 'Farmers Market Sunday', cat: 'Outdoors' },
  { name: 'Hiking at Runyon Canyon', cat: 'Outdoors' },
  { name: 'Cooking at home', cat: 'Food' },
  { name: 'Late Night Drive', cat: 'Outdoors' },
  { name: 'Mini Golf in Burbank', cat: 'Activities' },
  { name: 'Homemade Pasta Night', cat: 'Food' },
  { name: 'Movie night', cat: 'Activities' },
]
const NEW = { name: 'Rooftop Ramen Night', cat: 'Food' }
const MAX_Q = Math.ceil(Math.log2(LIST.length + 1))

export function PlakGame() {
  const [lo, setLo] = useState(0)
  const [hi, setHi] = useState(LIST.length)
  const [asked, setAsked] = useState(0)
  const done = lo === hi
  const mid = Math.floor((lo + hi) / 2)

  const pick = (newIsBetter: boolean) => {
    setAsked((n) => n + 1)
    if (newIsBetter) setHi(mid)
    else setLo(mid + 1)
  }
  const reset = () => { setLo(0); setHi(LIST.length); setAsked(0) }

  const rows = done ? [...LIST.slice(0, lo), { ...NEW, isNew: true }, ...LIST.slice(lo)] : LIST

  return (
    <div className="pg">
      <div className="pg-play">
        <p className="pg-kicker">Try it</p>
        {!done ? (
          <>
            <p className="pg-title">Which was the better date?</p>
            <p className="pg-sub">You loved {NEW.name}. Answer and watch Plak find its rank.</p>
            <div className="pg-cards">
              <button type="button" className="pg-card" onClick={() => pick(true)}>
                <span className="pg-card-name">{NEW.name}</span>
                <span className="pg-card-meta">New</span>
              </button>
              <span className="pg-vs" aria-hidden="true">versus</span>
              <button type="button" className="pg-card" key={mid} onClick={() => pick(false)}>
                <span className="pg-card-name">{LIST[mid].name}</span>
                <span className="pg-card-meta">currently #{mid + 1}</span>
              </button>
            </div>
            <p className="pg-count" aria-live="polite">Question {asked + 1} of at most {MAX_Q}</p>
          </>
        ) : (
          <div className="pg-done" aria-live="polite">
            <p className="pg-result">#{lo + 1}</p>
            <p className="pg-title">Placed in {asked} {asked === 1 ? 'question' : 'questions'}.</p>
            <p className="pg-sub">
              Checking one date at a time could take {LIST.length}. Each answer cuts the list in half, so even
              a list of 100 dates needs 7 questions at most.
            </p>
            <button type="button" className="pg-again" onClick={reset}>Try again</button>
          </div>
        )}
      </div>

      <ol className="pg-list" aria-label="Your ranked dates">
        {rows.map((r, i) => {
          const isNew = 'isNew' in r
          const out = !done && (i < lo || i >= hi)
          const vs = !done && i === mid
          return (
            <li key={r.name} className={`pg-row${out ? ' out' : ''}${vs ? ' vs' : ''}${isNew ? ' new' : ''}`}>
              <span className="pg-rank">{i + 1}</span>
              <span className="pg-name">{r.name}</span>
              <span className="pg-cat">{r.cat}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
