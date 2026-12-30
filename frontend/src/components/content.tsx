import style from '@/styles/Content.module.css';

const Content = () => {
    return (
        <section className={style.hero}>
            <h1>
                Convert SQL Dialects to Databricks SQL<br />in Minutes, Not Hours
            </h1>
            <p>
                AI-powered conversion with 90% accuracy. Handle complex queries,
                large files, and get results in 1–2 minutes instead of 5–10 minutes.
            </p>

            <div className={style.benefits}>
                <div className={style.benefit}>
                    <div className={style['benefit-number']}>90%</div>
                    <div className={style['benefit-text']}>Accuracy Rate</div>
                </div>
                <div className={style.benefit}>
                    <div className={style['benefit-number']}>1–2</div>
                    <div className={style['benefit-text']}>Minutes Processing</div>
                </div>
                <div className={style.benefit}>
                    <div className={style['benefit-number']}>500+</div>
                    <div className={style['benefit-text']}>Line Support</div>
                </div>
            </div>
        </section>
    );
};

export default Content;
