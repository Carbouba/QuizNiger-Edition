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
        <nav className=" w-full fixed bottom-0 left-0 z-1000 md:hidden
        flex items-center justify-around border-t border-gray-200 px-2 py-3 shadow-lg bg-white/85 backdrop-blur-sm">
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
                            `flex flex-col items-center gap-1 text-xs lg:hidden max-w-7xl mx-auto 
                            ${isPlayButton && 
                            "bg-qn-oasis p-4 rounded-full text-white flex items-center justify-center text-sm shadow-xl btn-3d-green"}
                            ${isActive 
                                ? `${item.label === 'classement' && isLeaderboardScreen && 'text-qn-terracotta font-bold '} ${item.label === 'communaute' && isCommunityScreen && 'text-qn-terracotta font-bold '} text-qn-terracotta font-bold ` 
                                : "text-slate-900 font-medium"}`
                    }
                    >
                        <Icon size={20} strokeWidth={` ${isPlayButton ? "4" : "2"}`}/>
                        {!isPlayButton && <span>{item.label}</span>}
                    </NavLink>
                )
            })}
        </nav>
    )
}