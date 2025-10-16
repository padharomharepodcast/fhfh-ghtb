import { MainLayout } from '@/components/layout/main-layout';
import { UserProfileClient } from './user-profile-client';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { getUserById } from '@/lib/database';
import { generateUserProfileMetadata, generateUserProfileStructuredData, generateBreadcrumbStructuredData } from '@/lib/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const user = await getUserById(id);
  
  if (!user) {
    return {
      title: 'User Not Found | PodDB Community',
      description: 'The user profile you are looking for could not be found.',
    };
  }
  
  return generateUserProfileMetadata(user);
}

export default async function UserProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUserById(id);
  
  if (!user) {
    notFound();
  }
  
  return (
    <>
      {/* Structured Data for User Profile */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateUserProfileStructuredData(user))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbStructuredData([
            { name: 'Home', url: 'https://community.poddb.pro' },
            { name: 'Profile', url: 'https://community.poddb.pro/profile' },
            { name: user.name, url: `https://community.poddb.pro/profile/${user.id}` }
          ]))
        }}
      />
      
      <MainLayout sidebar={<RightSidebar />}>
        <UserProfileClient userId={id} />
      </MainLayout>
    </>
  );
}
