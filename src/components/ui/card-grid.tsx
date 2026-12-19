import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface Article {
  id: string | number;
  imageSrc: string;
  title: string;
  linkText: string;
  linkHref: string;
}

interface ArticleCardGridProps {
  title: string;
  articles: Article[];
}

export const ArticleCardGrid: React.FC<ArticleCardGridProps> = ({ title, articles }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring' as const,
        stiffness: 100,
      },
    },
  };

  return (
    <section className="w-full max-w-6xl mx-auto py-8 sm:py-12 px-0 sm:px-4 md:px-6 bg-transparent text-foreground">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6 sm:mb-8">
        {title}
      </h2>
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        {articles.map((article) => (
          <motion.div
            key={article.id}
            variants={itemVariants}
            whileHover={{ y: -8 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Link
              to={article.linkHref}
              className="group block h-full overflow-hidden rounded-lg bg-white/5 border border-white/10 hover:border-white/20 transition-colors duration-300"
            >
              <div className="flex flex-col h-full">
                <div className="overflow-hidden">
                  <img
                    src={article.imageSrc}
                    alt={article.title}
                    className="w-full h-48 object-cover transform group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-grow">
                  <h3 className="text-lg font-semibold text-white mb-4 flex-grow">
                    {article.title}
                  </h3>
                  <div className="flex items-center text-sm font-medium text-white/60 mt-auto group-hover:text-white transition-colors">
                    {article.linkText}
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
};
