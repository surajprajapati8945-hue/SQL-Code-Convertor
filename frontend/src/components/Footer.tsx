import styles from '@/styles/Main.module.css';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <p>
        © {new Date().getFullYear()} <a href="https://www.altysys.com" target="_blank" rel="noopener noreferrer">Altysys</a> SQL Migrator. All Rights Reserved.
      </p>
    </footer>
  );
};

export default Footer;