import {NavLink, Link, useLocation} from "react-router-dom";
import {House, Gamepad, Trophy, Users, UserRound, PlayIcon} from "lucide-react";


const navItems = [
    {label: "Accueil", path:"/" , icon: House},
    {label: "Classement", path: "/classement", icon: Trophy},
    {label: "Jouer", path: "/quiz", icon: PlayIcon},
    {label: "Communauté", path: "/communaute", icon: Users},
    {label: "Moi", path: "/moi", icon: UserRound},
]

export default function  BottomNavigation({onButtonClick}){
    const handleNavClick = () => {
        if (onButtonClick) onButtonClick();
    };
    const location = useLocation()
    return (
        <nav className="fixed inset-x-0 bottom-0 z-[1000] flex w-full items-center justify-around border-t border-gray-200 bg-white/95 px-1 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-lg backdrop-blur-sm md:hidden">
            {navItems.map((item) => {
                const Icon = item.icon
                const isLeaderboardScreen = location.pathname.startsWith('/classement')
                const isCommunityScreen = location.pathname.startsWith('/communaute')
                const isPlayButton = item.label === 'Jouer'
                return (
                    <NavLink
                        key={item.label}
                        to={item.path}
                        end={item.path === "/"}
                        onClick={() => handleNavClick()}
                        className={({isActive}) =>
                            `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-0.5 text-center text-[10px] leading-tight
                            ${isPlayButton && 
                            "mx-1 max-w-12 rounded-full bg-qn-oasis p-3 text-white shadow-xl btn-3d-green"}
                            ${isActive 
                                ? `${item.label === 'classement' && isLeaderboardScreen && 'text-qn-terracotta font-bold '} ${item.label === 'communaute' && isCommunityScreen && 'text-qn-terracotta font-bold '} text-qn-terracotta font-bold ` 
                                : "text-slate-900 font-medium"}`
                    }
                    >
                        <Icon size={20} strokeWidth={` ${isPlayButton ? "4" : "2"}`}/>
                        {!isPlayButton && <span className="max-w-full break-words">{item.label}</span>}
                    </NavLink>
                )
            })}
        </nav>
    )
}