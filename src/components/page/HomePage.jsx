import { Link } from 'react-router-dom';
import { FiBookOpen, FiSearch, FiCalendar } from 'react-icons/fi';
import { motion } from 'framer-motion';
import HeroSection from '../home/HeroSection';
import NewsList from '../../components/news/NewsList';
import LvlupLatestNews from '../../components/news/LvlupLatestNews';
import WeeklySummary from '../news/WeeklySummary';
import Trailer from '../../components/layout/Trailer';
import '../../style/HomePage.css';

const pageVariants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.5,
      staggerChildren: 0.1
    }
  },
  exit: { opacity: 0 }
};

const HomePage = () => {
  return (
    <motion.div
      className="home"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="hero-wrapper">
        <HeroSection />
      </div>

      <nav className="home-shortcuts home-band home-discovery" aria-label="Explorer LvlUp Eight">
        <Link className="home-shortcut" to="/lvlup-news"><FiBookOpen /><div><strong>Actualités</strong><span>Les articles de la rédaction</span></div></Link>
        <Link className="home-shortcut" to="/resume"><FiSearch /><div><strong>Explorer les jeux</strong><span>Retrouvez vos jeux préférés</span></div></Link>
        <Link className="home-shortcut" to="/releases"><FiCalendar /><div><strong>Prochaines sorties</strong><span>Préparez vos prochaines aventures</span></div></Link>
      </nav>
      <div className="lvlup-latest-news-section home-band home-editorial">
        <LvlupLatestNews />
      </div>

      <WeeklySummary />

      <section className="news-section home-band home-press" aria-labelledby="home-press-title">
        <NewsList />
      </section>
      <div className="home-band home-video">
        <Trailer videoId="i06GMloD_qA" />
      </div>
    </motion.div>
  );
};

export default HomePage;