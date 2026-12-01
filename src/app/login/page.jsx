import CampusStatistics from '@/components/CampusStatistics';
import LoginForm from './LoginForm';
import styles from './login.module.css';

export const metadata = { title: 'Sign in | Spark-Watch' };

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <a className={styles.back} href="/#roles">← Back to campus</a>
        <div className={styles.paper}>
          <LoginForm />
        </div>
        <div className={styles.snapshot}>
          <CampusStatistics />
        </div>
      </div>
    </main>
  );
}
