import { useApp } from '../context.jsx';

export default function Privacy() {
  const { lang } = useApp();
  return (
    <section className="block article-main">
      <h1 className="article-title">{lang === 'ne' ? 'गोपनीयता नीति' : 'Privacy Policy'}</h1>
      <p className="body-text">
        {lang === 'ne'
          ? 'हामी तपाईंको इमेल र टिप्पणीहरू केवल सदस्यता, मोडरेसन र सम्पर्कका लागि प्रयोग गर्छौं। तपाईंको जानकारी तेस्रो पक्षलाई बेचिँदैन। यस नीतिको पूर्ण पाठ तपाईंको वेबसाइटको कानुनी सल्लाहकारसँग मिलाएर अन्तिम गर्नुहोस्।'
          : 'We use your email and comments only for subscriptions, moderation and contact. We do not sell your information to third parties. Finalise this policy with your legal adviser before launch.'}
      </p>
    </section>
  );
}
