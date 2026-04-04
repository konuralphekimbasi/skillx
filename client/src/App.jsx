import React from 'react'

function App() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-blue-900">
      <div className="p-12 bg-white shadow-2xl rounded-3xl text-center border-t-8 border-blue-500">
        <h1 className="text-5xl font-black text-gray-900">
          SİSTEM AKTİF! 🚀
        </h1>
        <p className="mt-4 text-xl text-gray-600 font-medium">
          Konuralp, 1. Gün engelini başarıyla aştın.
        </p>
        <div className="mt-8 flex gap-4 justify-center">
          <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-bold uppercase">
            Frontend: OK
          </span>
          <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-bold uppercase">
            Tailwind v4: OK
          </span>
        </div>
      </div>
    </div>
  )
}

export default App