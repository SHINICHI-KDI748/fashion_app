export default function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": "https://stylscore.app/#app",
        "name": "STYLSCORE",
        "url": "https://stylscore.app",
        "description": "AIがコーデを100点満点で採点。バランス・色彩・トレンド・着こなし・TPOの5軸でプロ目線のスタイルアドバイスとブランド提案。",
        "applicationCategory": "LifestyleApplication",
        "operatingSystem": "iOS, Android, Web",
        "offers": [
          {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "JPY",
            "name": "無料プラン"
          },
          {
            "@type": "Offer",
            "price": "980",
            "priceCurrency": "JPY",
            "billingIncrement": "P1M",
            "name": "Premiumプラン"
          }
        ],
        "featureList": [
          "AI fashion scoring",
          "5-axis style analysis",
          "Brand recommendations",
          "Style advice",
          "Score history",
          "Leaderboard"
        ],
        "inLanguage": "ja"
      },
      {
        "@type": "Organization",
        "@id": "https://stylscore.app/#org",
        "name": "STYLSCORE",
        "url": "https://stylscore.app",
        "logo": "https://stylscore.app/icon-512.png"
      },
      {
        "@type": "WebSite",
        "@id": "https://stylscore.app/#site",
        "url": "https://stylscore.app",
        "name": "STYLSCORE — AIファッション採点",
        "inLanguage": "ja",
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": "https://stylscore.app/?q={search_term_string}"
          },
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
