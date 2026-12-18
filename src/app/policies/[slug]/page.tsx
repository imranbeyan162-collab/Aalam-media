'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';

const policiesContent: Record<string, { name: string; title: string; desc: string; content: string[] }> = {
  editorial: {
    name: 'Editorial Policy',
    title: 'Heera Gulaalaa',
    desc: 'Qajeelfama gaazexeessummaa, walabummaa fi dhugaa mirkaneessuu Aalam Media.',
    content: [
      'Aalam Media miidiyaa bilisaa fi qajeelfama ogummaa gaazexeessummaa hordofee hojjetudha.',
      'Gabaasni kamiyyuu osoo hin maxxanfamin dura qulqullina isaa gulaalaa olaanaadhaan mirkanaa\'uu qaba.',
      'Oduun kamiyyuu madda qabatamaa fi amansiisaa qabaachuu qaba; oduu loogii fi sobaa irraa guutummaatti fagaanna.',
      'Ergaan keenya "Addunyaa Islaamummaan Miidhagde" safuu, kabaja hawaasaa fi nagaa bu\'uureffata.'
    ]
  },
  correction: {
    name: 'Correction Policy',
    title: 'Heera Sirreeffama Gabaasaa',
    desc: 'Dogoggora yoo uumame haala iftoomina qabuun qajeelchuu.',
    content: [
      'Barruu kamiyyuu keessatti dogoggorri qubeeffamaa, lakkoofsaa, ykn yaadaa yoo mul\'ate battalatti sirreeffama ni kennina.',
      'Dubbistoonni kamiyyuu liinkii "Sirreeffama Gabaasaa" jedhu (barruu hunda jalatti argamu) fayyadamuun dogoggora argan nuuf erguu danda\'u.',
      'Sirreeffamni godhame hundi galmee sirreeffamaa keessatti ifatti galmaa\'ee taa\'a.'
    ]
  },
  privacy: {
    name: 'Privacy Policy',
    title: 'Heera Eegumsa Odeeffannoo Dhuunfaa',
    desc: 'Odeeffannoon miseensotaa fi dubbistootaa akkamitti akka eegamu.',
    content: [
      'Odeeffannoo miseensummaa fi tajaajila newsletter keessan eegumsa guutuudhaan qabanna.',
      'Odeeffannoo keessan qaama sadaffaaf dabarsee hin kenninu.',
      'Heera seera qabeessaa fi nageenya sarvaroota keenyaa yeroo yeroon ni haaromsina.'
    ]
  },
  terms: {
    name: 'Terms & Conditions',
    title: 'Heera fi Dambii Tajaajilaa',
    desc: 'Qajeelfama itti fayyadama weebsaayitii Aalam Media.',
    content: [
      'Qabiyyeen weebsaayitii kana irratti maxxanfamu hunduu mirgi isaa heeraan eegamaadha.',
      'Hayyama malee qabiyyee Aalam Media daldalaaf oolchuun dhowwaadha.',
      'Qabiyyeewwan barnootaa fi da\'awaa maddaa fi liinkii eeruun qooduun eeyyamamaadha.'
    ]
  },
  copyright: {
    name: 'Copyright Policy',
    title: 'Heera Abbaa Qabeenyummaa',
    desc: 'Mirga waraabbii fi abbummaa qabiyyee.',
    content: [
      'Asxaan mallattoo Aalam Media fi wantoonni istaadiyoo keessatti waraabbaman qabeenya Aalam Media ti.',
      'Suuraalee fi barruuleen mirgi abbummaa isaanii qajeelfama seeraa hordofee eegama.'
    ]
  },
  advertisement: {
    name: 'Advertisement Policy',
    title: 'Heera Beeksisaa',
    desc: 'Heera fi qajeelfama beeksisa fudhachuu.',
    content: [
      'Beeksisni kamiyyuu heera fi safuu Islaamaa kan hin sarbinee fi daldala haqa qabeessa ta\'uu qaba.',
      'Beeksisni maxxanfamu hundi barruulee oduutiin adda bahee mallattoo "Beeksisa / Sponsored" qabaata.'
    ]
  },
  disclaimer: {
    name: 'Disclaimer',
    title: 'Ibsa Dhimma Qulqullinaa',
    desc: 'Ibsa waliigalaa qabiyyee fi yaada dhuunfaa ilaalchisee.',
    content: [
      'Yaadonni barreessitoota kutaalee Yaada fi Xiinxala (Opinion) keessatti dhiyaatan ilaalcha barreessaa qofa calaqqisuu danda\'u.',
      'Aalam Media dhugaa mirkaneessuuf tattaaffii hunda godha.'
    ]
  }
};

export default function PolicyPage() {
  const { t } = useLanguage();
  const params = useParams();
  const slug = (params?.slug as string) || '';
  const policy = policiesContent[slug];

  if (!policy) {
    return (
      <PageShell narrow>
        <div className="py-16 text-center space-y-4">
          <p className="text-xl text-white">{t('pages.policyNotFound')}</p>
          <Link href="/" className="text-emerald-400 font-semibold hover:underline">{t('pages.backHome')}</Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell narrow>
      <div lang="om" dir="ltr" className="space-y-8">
        <PageHeader title={policy.title} intro={policy.desc} />
        <p className="-mt-6 text-sm text-gray-500">{policy.name}</p>
        <ol className="space-y-4 list-decimal ps-6 marker:text-emerald-500 marker:font-bold text-[1.0625rem] sm:text-lg text-gray-200 leading-[1.75]">
          {policy.content.map(point => <li key={point}>{point}</li>)}
        </ol>
      </div>

      <nav aria-label={t('pages.policies')} className="pt-6 border-t border-gray-800">
        <h2 className="text-sm font-bold text-white mb-3">{t('pages.policies')}</h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {Object.entries(policiesContent).map(([key, item]) => (
            <li key={key}>
              <Link href={`/policies/${key}`} aria-current={key === slug ? 'page' : undefined} className={key === slug ? 'text-white font-semibold' : 'text-gray-400 hover:text-white'}>
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </PageShell>
  );
}
