import styles from './Dashboard.module.css'

interface DashboardProps {
  username: string
  onLogout: () => void
}

export default function Dashboard({ username, onLogout }: DashboardProps) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.avatar} aria-hidden="true">
          {username.charAt(0).toUpperCase()}
        </div>
        <h1 className={styles.heading}>Welcome, {username}!</h1>
        <p className={styles.subheading}>You have successfully signed in.</p>
        <button className={styles.logoutButton} onClick={onLogout}>
          Sign out
        </button>
      </div>
    </div>
  )
}
