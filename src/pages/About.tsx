import Layout from "@/components/Layout";
import { Award, Users, Globe, Heart } from "lucide-react";
import maldivesImg from "@/assets/dest-maldives.jpg";

const team = [
  { name: "Rajesh Sharma", role: "CEO & Founder", exp: "20 years in travel" },
  { name: "Priya Mehta", role: "Head of Holidays", exp: "Expert in Asia & Europe" },
  { name: "Arjun Kapoor", role: "Visa Specialist", exp: "Processed 5000+ visas" },
  { name: "Sunita Rao", role: "Customer Success", exp: "Dedicated to your journey" },
];

export default function AboutPage() {
  return (
    <Layout
      title="About Us | Vayu Travels"
      description="Learn about Vayu Travels - India's trusted travel agency since 2015. Our story, values and dedicated team."
    >
      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-16">
        <div className="container-site text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
            About <span className="text-cta">Vayu Travels</span>
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Turning travel dreams into reality since 2015. Trusted by 50,000+ happy travelers.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="badge-teal mb-4 w-fit">Our Story</div>
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                A Passion for Travel, A Commitment to Excellence
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Founded in 2015 by Rajesh Sharma, Vayu Travels began with a simple mission: to make world-class travel accessible to every Indian traveler. What started as a small office in Connaught Place has grown into one of India's most trusted travel agencies.
                </p>
                <p>
                  Over the past 8 years, we've curated experiences for honeymoon couples, family vacations, solo adventurers, and corporate travelers. Our team of 50+ travel experts brings deep destination knowledge and genuine passion to every booking.
                </p>
                <p>
                  We believe travel is more than a trip — it's a transformation. Every journey we plan is designed to create lasting memories and open new perspectives.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <img src={maldivesImg} alt="Travel experts" className="w-full h-80 object-cover" />
              </div>
              <div className="absolute -top-4 -right-4 bg-brand-gradient rounded-xl p-5 shadow-lg text-white text-center">
                <p className="font-display font-bold text-3xl">8+</p>
                <p className="text-sm text-white/80">Years of Excellence</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-pad bg-muted">
        <div className="container-site">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Heart, title: "Customer First", desc: "Your satisfaction and safety are our top priority on every journey." },
              { icon: Award, title: "Excellence", desc: "We set high standards for ourselves and never compromise on quality." },
              { icon: Globe, title: "Global Reach", desc: "Connections worldwide to bring you the best deals and experiences." },
              { icon: Users, title: "Trust", desc: "Built on transparency, honesty, and genuine care for every traveler." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card rounded-2xl p-6 text-center border border-border card-lift">
                <div className="w-14 h-14 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-display font-bold text-foreground mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">Meet Our Team</h2>
            <p className="text-muted-foreground">Passionate travel experts dedicated to your perfect journey</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member) => (
              <div key={member.name} className="bg-card rounded-2xl p-6 text-center border border-border card-lift">
                <div className="w-16 h-16 rounded-full bg-brand-gradient flex items-center justify-center mx-auto mb-4">
                  <span className="font-display font-bold text-white text-xl">{member.name[0]}</span>
                </div>
                <h3 className="font-display font-bold text-foreground">{member.name}</h3>
                <p className="text-sm font-medium text-secondary mb-1">{member.role}</p>
                <p className="text-xs text-muted-foreground">{member.exp}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
