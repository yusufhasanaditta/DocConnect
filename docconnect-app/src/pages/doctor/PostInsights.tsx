import { BarChart2 } from 'lucide-react';
import { useParams } from 'react-router-dom';
import PostCard from '../../components/doctor/PostCard';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import InsightBoard from '../../components/social/InsightBoard';
import { useFeed } from '../../context/selectors';
import { usePostStats } from '../../hooks/usePostStats';
import { useLang } from '../../hooks/usePrefs';

/** Every post of mine together at /insights, or one post by its id. */
const PostInsights = () => {
  const { id } = useParams();
  const { t } = useLang();
  const stats = usePostStats('doctor');
  const post = useFeed('doctor').find((p) => p.id === id);
  const posts = id ? stats.filter((p) => p.id === id) : stats;
  return (
    <div className="screen screen--wide">
      <TopBar title={id ? t('Post insights', 'পোস্টের হিসাব') : t('Insights', 'পোস্টের হিসাব')} />
      <div className="screen-pad work-page">
        {posts.length ? <>{post ? <PostCard post={post} /> : null}<InsightBoard posts={posts} side="doctor" one={Boolean(id)} /></>
          : <EmptyState icon={<BarChart2 size={26} />} title={id ? t('Post not found', 'পোস্টটি পাওয়া যায়নি') : t('No posts yet', 'এখনো কোনো পোস্ট নেই')} note={id ? t('It may have been deleted, or it belongs to someone else.', 'হয়তো মুছে ফেলা হয়েছে, অথবা অন্য কারও।') : t('Write one and its figures appear here.', 'একটি লিখুন, হিসাব এখানে আসবে।')} />}
      </div>
    </div>
  );
};

export default PostInsights;
