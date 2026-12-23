import { useEffect, useState } from "react";
import { FiArrowRight, FiGitBranch, FiUsers, FiBox, FiTrendingUp } from "react-icons/fi";
import { getBusinesses, getBusinessBranches } from "../../api/businessesApi";
import styles from "./OwnerConsole.module.css";

export default function OwnerConsole({ user, onOpen }) {
  const [businesses, setBusinesses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await getBusinesses();
        const rows = response?.data || [];
        if (!rows.length) throw new Error("No businesses are available to this owner account.");
        const branchResults = await Promise.all(rows.map(async (business) => {
          const response = await getBusinessBranches(business.id);
          return (response?.data || []).map((branch) => ({ ...branch, business_name: business.name }));
        }));
        if (active) {
          setBusinesses(rows);
          setBranches(branchResults.flat());
        }
      } catch (err) {
        if (active) setError(err?.response?.data?.message || err.message || "Could not load your business overview.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const totals = branches.reduce((sum, branch) => ({
    users: sum.users + Number(branch.users_count || 0),
    products: sum.products + Number(branch.products_count || 0),
    sales: sum.sales + Number(branch.sales_count || 0)
  }), { users: 0, products: 0, sales: 0 });

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>OWNER WORKSPACE</span>
          <h2>{businesses.length === 1 ? businesses[0].name : "All businesses"}</h2>
          <p>Review every business and branch, then jump into the work that needs attention.</p>
        </div>
        <button className={styles.primary} onClick={() => onOpen("Settings")}>Manage business <FiArrowRight /></button>
      </header>

      {loading ? <div className={styles.message}>Loading branch overview…</div> : null}
      {error ? <div className={styles.error}>{error}</div> : null}
      {!loading && !error ? <>
        <section className={styles.stats}>
          <article><span><FiGitBranch /></span><strong>{branches.length}</strong><small>Branches</small></article>
          <article><span><FiUsers /></span><strong>{totals.users}</strong><small>Staff accounts</small></article>
          <article><span><FiBox /></span><strong>{totals.products}</strong><small>Branch products</small></article>
          <article><span><FiTrendingUp /></span><strong>{totals.sales}</strong><small>Recorded sales</small></article>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeading}><div><h3>All branches</h3><p>Review each branch’s activity and open its full management tools.</p></div><button className={styles.textButton} onClick={() => onOpen("Settings")}>Business settings <FiArrowRight /></button></div>
          <div className={styles.branchGrid}>
            {branches.map((branch) => <article className={styles.branch} key={branch.id}>
              <div className={styles.branchTitle}><div><h4>{branch.name}</h4><span className={Number(branch.is_active) ? styles.active : styles.inactive}>{Number(branch.is_active) ? "Active" : "Inactive"}</span></div><span className={styles.branchIcon}><FiGitBranch /></span></div>
              <p className={styles.slug}>{branch.business_name} · {branch.slug}</p>
              <div className={styles.branchStats}><span><b>{branch.users_count || 0}</b> staff</span><span><b>{branch.products_count || 0}</b> products</span><span><b>{branch.sales_count || 0}</b> sales</span></div>
              <button className={styles.openButton} onClick={() => onOpen("Users")}>Manage staff <FiArrowRight /></button>
            </article>)}
            {!branches.length ? <div className={styles.message}>No branches found for this business.</div> : null}
          </div>
        </section>

        <section className={styles.actions}>
          <button onClick={() => onOpen("Users")}><FiUsers /><span><b>Staff accounts</b><small>Review accounts, PINs, permissions, and branch assignments.</small></span><FiArrowRight /></button>
          <button onClick={() => onOpen("Sales")}><FiTrendingUp /><span><b>Sales and corrections</b><small>Review transactions, issue refunds, and correct historical sales.</small></span><FiArrowRight /></button>
          <button onClick={() => onOpen("Reports Overview")}><FiBox /><span><b>Business reports</b><small>Compare sales and activity across branches.</small></span><FiArrowRight /></button>
        </section>
      </> : null}
    </main>
  );
}
