import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, GraduationCap, Code, Palette, Brain, TestTube } from 'lucide-react';

const TeamSection = () => {
  const teamMembers = [
    {
      name: 'Tanay Saha',
      role: 'Project Lead & Developer',
      course: 'CSE Core',
      year: '1st Year',
      description: 'Leading the project development and technical architecture',
      icon: Code,
      color: 'text-primary'
    },
    {
      name: 'Priyani Mandal',
      role: 'Content & Research',
      course: 'BSc Physics',
      year: '1st Year',
      description: 'Mental health content research and educational materials',
      icon: Brain,
      color: 'text-secondary'
    },
    {
      name: 'Ananya Das',
      role: 'UI/UX Design',
      course: 'BSc Physics',
      year: '1st Year',
      description: 'User interface design and experience optimization',
      icon: Palette,
      color: 'text-primary'
    },
    {
      name: 'Rajtanu Sahoo',
      role: 'Frontend Development',
      course: 'CSE Core',
      year: '1st Year',
      description: 'User interface development and frontend optimization',
      icon: Code,
      color: 'text-secondary'
    },
    {
      name: 'Juned',
      role: 'AI Integration',
      course: 'CSE Data Science',
      year: '1st Year',
      description: 'Artificial intelligence and machine learning integration',
      icon: Brain,
      color: 'text-primary'
    },
    {
      name: 'Sayantan Das',
      role: 'Testing & Quality Assurance',
      course: 'BSc Physics',
      year: '1st Year',
      description: 'Software testing and quality control processes',
      icon: TestTube,
      color: 'text-secondary'
    }
  ];

  return (
    <section className="py-16 bg-gradient-glass">
      <div className="container-responsive">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Users className="w-8 h-8 text-primary" />
            <h2 className="text-3xl font-bold gradient-text">Our Team</h2>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Meet the dedicated 1st-year students behind AuraMind AI - genuine passion for mental health technology
          </p>
          <div className="flex justify-center mt-4">
            <Badge variant="outline" className="bg-security/10 text-security border-security/20">
              <GraduationCap className="w-4 h-4 mr-2" />
              First Year Students - Genuine Project
            </Badge>
          </div>
        </div>

        {/* Team Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teamMembers.map((member, index) => (
            <Card 
              key={member.name} 
              className="glass-card p-6 text-center animate-fade-in hover:shadow-glow transition-all duration-300"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-primary rounded-2xl flex items-center justify-center wellness-glow">
                <member.icon className={`w-8 h-8 text-primary-foreground`} />
              </div>
              
              <h3 className="text-xl font-bold mb-2">{member.name}</h3>
              <p className="text-primary font-medium mb-1">{member.role}</p>
              
              <div className="flex justify-center space-x-2 mb-3">
                <Badge variant="outline" className="text-xs">
                  {member.course}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {member.year}
                </Badge>
              </div>
              
              <p className="text-sm text-muted-foreground leading-relaxed">
                {member.description}
              </p>
            </Card>
          ))}
        </div>

        {/* Authenticity Note */}
        <div className="mt-12 text-center">
          <Card className="glass-card p-6 max-w-2xl mx-auto">
            <h3 className="text-lg font-bold mb-3 text-primary">Genuine Student Project</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              We are first-year students passionate about creating meaningful technology for mental health. 
              This project represents our genuine effort to learn and contribute to mental wellness in our community. 
              No fake experience or exaggerated qualifications - just dedicated students working together.
            </p>
            <div className="flex justify-center mt-4">
              <Badge variant="outline" className="bg-accent/20 text-accent-foreground">
                🎓 Real Students, Real Impact
              </Badge>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default TeamSection;