

export default function Buttons({type, onClick, text, Icon, size}){
    if (type === 'green'){
        return <button
                onClick={() => {
                    onClick()
                }}
                type="submit"
                className="w-full py-3 px-4 group bg-brand-green hover:bg-brand-green-hover  text-white font-bold text-sm rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 hover:scale-[1.02] transition-all"
            >
                <Icon size={size} className="transition-all group-hover:scale-[1.5] " />
            {text}
            </button>
    }
    if (type === 'red'){
        return <button
                onClick={() => {
                    onClick()
                }}
                type="submit"
                className="w-full py-3 px-4 group bg-quiz-error hover:bg-brand-orange-hover   text-white font-bold text-sm rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 hover:scale-[1.02] transition-all"
            >
                <Icon size={size} className="transition-all group-hover:scale-[1.5] " />
            {text}
            </button>
    }
    if (type === 'blue'){
        return <button
                onClick={() => {
                    onClick()
                }}
                type="submit"
                className="w-full py-3 px-4 group bg-blue-600 hover:bg-blue-700  text-white font-bold text-sm rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 hover:scale-[1.02] transition-all"
            >
                <Icon size={size} className="transition-all group-hover:scale-[1.5] " />
            {text}
            </button>
    }
}