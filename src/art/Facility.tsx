import { memo } from 'react'
import { Finish, flare, repeat, usePaint, spectra } from './finish'
import { buildings } from '../meta/base'

export const Facility = memo(function Facility({ i }: { i: number }) {
  const p = usePaint(spectra[[1, 0, 2, 3, 4, 5, 3, 4, 1, 0][i]])
  function block(x: number, y: number, h: number, w = 1) {
    return (
      <g transform={`translate(${x} ${y}) scale(${w} 1)`}>
        <path
          d={`M0 0L22-10 56 1V${h}L35 ${h + 10} 0 ${h}Z`}
          fill={p.dark}
          stroke="#071228"
          strokeWidth="2"
        />
        <path fill={p.metal} d={`M0 0L35 11V${h + 10}L0 ${h}Z`} />
        <path fill="#ceebff" d="M0 0L22-10 56 1 35 11Z" />
        <path fill={p.dark} d="M7 0L23-7 50 1 34 8Z" />
        <path fill={p.glass} d="M2 3L34 13 55 4V8L34 17 2 7Z" />
        {repeat(Math.floor((h - 7) / 7), (j) => (
          <g transform={`translate(0 ${10 + j * 7})`}>
            <path d="M4 0L30 8V13L4 5Z" fill="#0b1828" />
            <path
              d="M6 1L16 4V6L6 3ZM23 6L28 8V10L23 8ZM39 8L52 2V4L39 10Z"
              fill={j % 3 ? p.tone : p.light}
            />
          </g>
        ))}
      </g>
    )
  }
  function cylinder(x: number, y: number, h: number, glass = false) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <path
          fill={glass ? p.glass : p.metal}
          stroke="#0b1b2e"
          strokeWidth="2"
          d={`M-11 0H11V${h}q-11 9-22 0Z`}
        />
        <ellipse rx="12" ry="5" fill={p.dark} stroke={p.metal} strokeWidth="3" />
        <ellipse rx="8" ry="3" fill={p.core} />
        {repeat(2, (j) => (
          <path d={`M-11 ${j ? h - 9 : 6}q11 7 22 0`} stroke={p.dark} strokeWidth="4" fill="none" />
        ))}
        {flare(p, 0, -1, 8)}
      </g>
    )
  }
  const towers = [
    () => (
      <>
        {block(48, 27, 50)}
        {block(72, 15, 20, 0.42)}
        <path d="M87 20V1M95 23V9" stroke="white" strokeWidth="2" />
        {flare(p, 87, 7, 7)}
      </>
    ),
    () => (
      <>
        {cylinder(95, 17, 48)}
        {cylinder(71, 8, 56)}
        {block(39, 50, 27, 1.1)}
      </>
    ),
    () => (
      <>
        {block(37, 62, 17, 1.4)}
        {cylinder(56, 32, 34, true)}
        {cylinder(79, 13, 53, true)}
        {cylinder(102, 34, 31, true)}
      </>
    ),
    () => (
      <>
        {cylinder(70, 37, 42)}
        {cylinder(95, 40, 34)}
        <path d="M54 39L82 3 109 39 81 68Z" stroke={p.light} strokeWidth="2" fill={p.glass} />
        <path d="M82 4L80 67 63 44Z" fill={p.light} />
        {flare(p, 81, 41, 18)}
      </>
    ),
    () => (
      <>
        {block(71, 14, 51, 0.62)}
        {block(42, 46, 30, 1.18)}
        <path d="M51 38L80 29 110 39 81 50Z" fill={p.glass} />
        <path d="M70 10V46L49 35 70 21" fill={p.energy} stroke="#fff" strokeWidth="2" />
      </>
    ),
    () => (
      <>
        {block(47, 24, 53, 1.15)}
        <path fill="#f0fff8" d="M59 41L67 44V53L76 56V64L67 61V71L59 68V58L51 55V47L59 50Z" />
        {flare(p, 63, 54, 9)}
      </>
    ),
    () => (
      <>
        {block(42, 38, 29, 1.38)}
        {repeat(3, (j) => block(34 + j * 22, 55 + j * 6, 22, 0.41))}
      </>
    ),
    () => (
      <>
        {block(55, 53, 23)}
        <path d="M62 58L80 18 97 56Z" fill={p.metal} stroke="#081624" strokeWidth="3" />
        <path d="M40 33Q108 77 113 5Z" stroke={p.light} strokeWidth="2" fill={p.metal} />
        <ellipse
          cx="77"
          cy="19"
          rx="39"
          ry="10"
          transform="rotate(-21 77 19)"
          fill={p.dark}
          stroke={p.metal}
          strokeWidth="3"
        />
        <path d="M81 32L67 4" stroke="white" strokeWidth="3" />
        {flare(p, 68, 9, 12)}
      </>
    ),
    () => (
      <>
        {block(67, 17, 48, 0.9)}
        {block(39, 29, 43, 0.95)}
        {block(58, 60, 22, 1.06)}
      </>
    ),
    () => (
      <>
        {block(43, 46, 30, 1.18)}
        {cylinder(80, 28, 29)}
        {repeat(2, (j) => (
          <g transform={`translate(${j * 15} ${j * 4})`}>
            <path d="M65 26L100 2 108 12 73 37Z" fill={p.metal} stroke="#0a1927" strokeWidth="3" />
            {flare(p, 103, 7, 8)}
          </g>
        ))}
      </>
    ),
  ]
  return (
    <svg viewBox="0 0 160 118" className="facility" aria-label={buildings[i].name}>
      <Finish p={p} />
      <path d="M5 77L75 43 155 76V90L85 117 5 93Z" fill={p.dark} stroke="#061527" strokeWidth="2" />
      <path d="M6 78L75 44 154 76 85 106Z" fill={p.metal} />
      <path d="M15 77L74 51 144 76 85 100Z" fill="#1a2c40" />
      <path d="M10 84L85 108 151 81V87L85 113 10 90Z" fill={p.glass} />
      {block(102, 51, 22, 0.7)}
      {block(20, 61, 16, 0.72)}
      {towers[i]()}
      {block(81, 73, 17, 0.62)}
      {flare(p, 98, 89, 7)}
    </svg>
  )
})
