import {useEffect, useState} from 'react';
import {useLanguage} from '@/contexts/LanguageContext';
import {useTheme} from 'next-themes';
import {Menu, Moon, Sun, X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {AnimatePresence, motion} from 'framer-motion';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Link} from "react-router-dom";

const languages = [
    {
        code: 'uz',
        label: 'UZ',
        flag: 'https://purecatamphetamine.github.io/country-flag-icons/3x2/UZ.svg'
    },
    {
        code: 'ru',
        label: 'РУ',
        flag: 'https://purecatamphetamine.github.io/country-flag-icons/3x2/RU.svg'
    },
    {
        code: 'en',
        label: 'EN',
        flag: 'https://purecatamphetamine.github.io/country-flag-icons/3x2/GB.svg'
    },
] as const;

const Header = () => {
    const { lang, setLang, t } = useLanguage();
    const { theme, setTheme } = useTheme();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navItems = [
        { label: t('nav.download'), href: '#download' },
        { label: t('nav.features'), href: '#hero' },
        { label: t('nav.solutions'), href: '#solution' },
        { label: t('nav.hardware'), href: '#hardware' },
        { label: t('nav.pricing'), href: '#pricing' },
        { label: t('nav.faq'), href: '#faq' },
    ];

    const scrollTo = (href: string) => {
        setMobileOpen(false);
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    };

    const currentLang = languages.find((l) => l.code === lang) || languages[0];

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                scrolled
                    ? 'bg-background/80 backdrop-blur-xl shadow-md border-b border-border'
                    : 'bg-[hsl(var(--glass))]'
            }`}
        >
            <div className="container mx-auto flex items-center justify-between h-20 px-4">

                <Link
                    to="/"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="flex items-center shrink-0"
                >
                    <img
                        src={
                            theme === "dark"
                                ? "/logo-dark.svg"
                                : "/logo-light.svg"
                        }
                        alt="K-Tech POS"
                        className="hidden sm:block h-11 w-auto object-contain"
                    />

                    <img
                        src={
                            theme === "dark"
                                ? "/sm-logo-light.svg"
                                : "/sm-logo.svg"
                        }
                        alt="K-Tech POS"
                        className="block sm:hidden h-10 w-auto object-contain"
                    />
                </Link>

                <nav className="hidden lg:flex items-center gap-6">
                    {navItems.map((item) => (
                        <button
                            key={item.href}
                            onClick={() => scrollTo(item.href)}
                            className="relative text-md font-medium text-muted-foreground hover:text-foreground transition-colors after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 after:bg-primary after:transition-all hover:after:w-full"
                        >
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="hidden lg:flex items-center gap-4">

                    <div className="pt-1">
                        <Select
                            value={lang}
                            onValueChange={(value) => setLang(value as typeof lang)}
                        >
                            <SelectTrigger className="w-[105px] h-10 px-2.5 flex items-center gap-2">
                                <SelectValue>
                                    <div className="flex items-center gap-2 font-medium">
                                        <img
                                            src={currentLang.flag}
                                            alt={currentLang.label}
                                            className="w-5 h-3.5 object-cover rounded-xs shadow-xs"
                                        />
                                        <span>{currentLang.label}</span>
                                    </div>
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent align="end">
                                {languages.map((item) => (
                                    <SelectItem key={item.code} value={item.code}>
                                        <div className="flex items-center gap-2 font-medium">
                                            <img
                                                src={item.flag}
                                                alt={item.label}
                                                className="w-5 h-3.5 object-cover rounded-xs shadow-xs"
                                            />
                                            <span>{item.label}</span>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className="relative"
                    >
                        <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    </Button>

                    <Button
                        onClick={() => window.open("https://app.pos.k-tech.uz/authentication/login", "_blank")}
                        className="bg-primary text-lg hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transition-all"
                    >
                        {t('nav.login')}
                    </Button>
                </div>

                <button
                    className="lg:hidden text-foreground transition-transform active:scale-90"
                    onClick={() => setMobileOpen(!mobileOpen)}
                >
                    {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
            </div>

            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.25 }}
                        className="lg:hidden overflow-hidden border-t border-border bg-background/95 backdrop-blur-xl"
                    >
                        <div className="p-4 flex flex-col gap-3">
                            {navItems.map((item) => (
                                <button
                                    key={item.href}
                                    onClick={() => scrollTo(item.href)}
                                    className="text-sm font-medium text-muted-foreground hover:text-foreground text-left py-2 transition-colors"
                                >
                                    {item.label}
                                </button>
                            ))}

                            <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
                                <Select
                                    value={lang}
                                    onValueChange={(value) => setLang(value as typeof lang)}
                                >
                                    <SelectTrigger className="w-full flex items-center gap-2">
                                        <SelectValue>
                                            <div className="flex items-center gap-2 font-medium">
                                                <img
                                                    src={currentLang.flag}
                                                    alt={currentLang.label}
                                                    className="w-5 h-3.5 object-cover rounded-xs shadow-xs"
                                                />
                                                <span>{currentLang.label}</span>
                                            </div>
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {languages.map((item) => (
                                            <SelectItem key={item.code} value={item.code}>
                                                <div className="flex items-center gap-2 font-medium">
                                                    <img
                                                        src={item.flag}
                                                        alt={item.label}
                                                        className="w-5 h-3.5 object-cover rounded-xs shadow-xs"
                                                    />
                                                    <span>{item.label}</span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                >
                                    <Sun className="h-4 w-4 dark:hidden" />
                                    <Moon className="h-4 w-4 hidden dark:block" />
                                </Button>
                            </div>

                            <Button
                                onClick={() => window.open("https://app.pos.k-tech.uz/authentication/login", "_blank")}
                                className="w-full bg-primary text-primary-foreground mt-2 shadow-md"
                            >
                                {t('nav.login')}
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Header;