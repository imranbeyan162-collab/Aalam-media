'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import PageHeader, { PageShell } from '@/components/layout/PageHeader';
import { SectionHeading } from '@/components/news/NewsCard';

const MISSION = "Hawaasa keenyaaf odeeffannoo amansiisaa, barnoota Islaamaa qulqullina olaanaa qabu, fi aadaa Oromoo gabbisuun dhaloota beekumsa, safuu fi amanamummaan ijaarame horachuu.";
const VISION = "Gaanfa Afrikaa fi addunyaa irratti miidiyaa Islaamaa fi hawaasummaa ammayyaa, walaba, fi dhiibbaa gaarii uumuu danda'u ta'uun adda durummaan beekamuu.";
const FOUNDER_BIO = "Misbah Sheikh Husein hundeeffamaa fi hoggantoota duraa Aalam Media yoo ta'an, magaalaa Adaamaa irraa ka'uun miidiyaa ammayyaa sadarkaa addunyaalessaatti qophaa'e kana bu'uureessaniiru. Isaan barnoota Islaamaa bal'isuu, seenaa fi aadaa Oromoo guddisuu, fi hawaasaaf sagalee dhugaa ta'uuf kutannoo guddaadhaan socho'u.";
const VALUES = [
  {
    title: "Amanamummaa",
    desc: "Oduu fi odeeffannoo hunda amanamaa fi qulqullinaan dhiyeessuu."
  },
  {
    title: "Dhugaa",
    desc: "Dhugaa jiru qofa hawaasaaf ibsuu; loogii fi soba irraa fagaachuu."
  },
  {
    title: "Itti Gaafatamummaa",
    desc: "Ergaa tamsaafamu hundaaf hawaasa fi seera duratti itti gaafatamummaa fudhachuu."
  },
  {
    title: "Beekumsa",
    desc: "Barnoota Islaamaa fi aadaa bal'aa dhaloota beekumsaan ijaaru dhiyeessuu."
  },
  {
    title: "Hawaasummaa",
    desc: "Tokkummaa, nagaa fi wal-danda'uu hawaasaa cimsuu."
  },
  {
    title: "Ogummaa",
    desc: "Qajeelfama gaazexeessummaa ammayyaa fi safuu ogummaa hordofuu."
  }
];

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <PageShell>
      <PageHeader title={t('nav.aboutUs')} intro={t('brand.tagline')} />

      <div lang="om" dir="ltr" className="space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-white">{t('pages.mission')}</h2>
            <p className="text-[1.0625rem] sm:text-lg text-gray-200 leading-[1.75]">{MISSION}</p>
          </section>
          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-white">{t('pages.vision')}</h2>
            <p className="text-[1.0625rem] sm:text-lg text-gray-200 leading-[1.75]">{VISION}</p>
          </section>
        </div>

        <section>
          <SectionHeading title={t('pages.values')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
            {VALUES.map(value => (
              <div key={value.title} className="space-y-1">
                <h3 className="text-lg font-bold text-white">{value.title}</h3>
                <p className="text-base text-gray-300 leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start border-t-2 border-emerald-600 pt-8">
          <img
            src="/images/founder-misbah.jpg"
            alt="Misbah Sheikh Husein"
            className="md:col-span-2 w-full aspect-[4/5] object-cover object-top rounded-md bg-gray-900"
          />
          <div className="md:col-span-3 space-y-4">
            <p className="text-sm font-semibold text-emerald-400">{t('pages.leadership')}</p>
            <h2 className="text-3xl font-extrabold text-white">Misbah Sheikh Husein</h2>
            <p className="text-[1.0625rem] sm:text-lg text-gray-200 leading-[1.75]">{FOUNDER_BIO}</p>
            <p className="text-lg italic text-gray-300">“{t('brand.slogan')}”</p>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
