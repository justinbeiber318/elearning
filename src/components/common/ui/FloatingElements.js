import {
  Braces,
  Code2,
  Database,
  FileCode2,
  GitBranch,
  Terminal,
} from 'lucide-react'

const floatItems = [
  {
    icon: <Braces className='h-8 w-8' />,
    label: 'JavaScript',
    className:
      'left-[14%] top-[14%] h-[68px] w-[68px] rounded-[24px] bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500 text-slate-950 shadow-[0_0_46px_rgba(251,191,36,0.45)]',
  },
  {
    icon: <FileCode2 className='h-7 w-7' />,
    label: 'Python',
    className:
      'left-[20%] bottom-[11%] h-[60px] w-[60px] rounded-[22px] bg-gradient-to-br from-blue-400 via-cyan-500 to-yellow-300 text-white shadow-[0_0_42px_rgba(56,189,248,0.38)]',
  },
  {
    icon: <Code2 className='h-7 w-7' />,
    label: 'React',
    className:
      'right-[15%] top-[12%] h-[58px] w-[58px] rounded-[20px] bg-gradient-to-br from-cyan-300 via-sky-500 to-blue-600 text-white shadow-[0_0_42px_rgba(14,165,233,0.42)]',
  },
  {
    icon: <Database className='h-7 w-7' />,
    label: 'Database',
    className:
      'right-[14%] bottom-[12%] h-[60px] w-[60px] rounded-[22px] bg-gradient-to-br from-emerald-300 via-teal-500 to-slate-900 text-cyan-50 shadow-[0_0_42px_rgba(45,212,191,0.32)]',
  },
  {
    icon: <Terminal className='h-7 w-7' />,
    label: 'Terminal',
    className:
      'left-[48%] top-[18%] h-[52px] w-[68px] rounded-[17px] bg-slate-950/80 text-green-300 shadow-[0_0_36px_rgba(74,222,128,0.25)]',
  },
  {
    icon: <GitBranch className='h-7 w-7' />,
    label: 'Git',
    className:
      'right-[34%] bottom-[10%] h-[54px] w-[54px] rounded-[18px] bg-gradient-to-br from-orange-400 via-red-500 to-pink-600 text-white shadow-[0_0_36px_rgba(248,113,113,0.32)]',
  },
]

const particles = Array.from({ length: 34 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  top: `${(index * 53) % 92}%`,
  size: `${(index % 5) + 4}px`,
  duration: `${3.4 + (index % 6) * 0.55}s`,
  delay: `${(index % 8) * 0.34}s`,
}))

export default function FloatingElements() {
  return (
    <>
      {particles.map(particle => (
        <span
          className='absolute z-[1] rounded-full bg-cyan-200/80 shadow-[0_0_18px_rgba(34,211,238,0.95)] animate-particle-fade'
          key={particle.id}
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            animationDuration: particle.duration,
            animationDelay: particle.delay,
          }}
        />
      ))}

      {floatItems.map((item, index) => (
        <div
          className={`absolute z-[2] grid place-items-center border border-cyan-200/30 font-black opacity-85 backdrop-blur-xl animate-float-fade scale-75 sm:scale-90 lg:scale-100 ${item.className}`}
          key={item.label}
          style={{
            animationDelay: `${index * 0.45}s`,
            animationDuration: `${4.2 + index * 0.35}s`,
          }}
          aria-label={item.label}
          title={item.label}
        >
          {item.icon}
        </div>
      ))}
    </>
  )
}
