import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { PublicCommentsThread } from '@/features/community/components/PublicCommentsThread'
import { ReportButton } from '@/features/community/components/ReportButton'
import { POST_CATEGORY_LABELS } from '@/features/community/constants'
import { getPostDetailFn } from '@/features/community/server'

export const Route = createFileRoute('/community/$postId')({
  loader: async ({ params }) => {
    const detail = await getPostDetailFn({ data: { id: params.postId } })
    if (!detail) {
      throw notFound()
    }
    return detail
  },
  component: PostThreadPage,
})

function PostThreadPage() {
  const { post, comments, isAuthenticated } = Route.useLoaderData()

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs text-text-muted">
        <Link to="/community" className="hover:text-text-primary">
          Community
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text-secondary">Thread</span>
      </nav>

      <article className="space-y-4 rounded-lg border border-border-subtle bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-text-primary">{post.authorName}</span>
            {post.authorUsername ? (
              <span className="font-mono text-xs text-text-muted">@{post.authorUsername}</span>
            ) : null}
            <span className="rounded-sm border border-border-strong bg-canvas px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-text-secondary">
              {POST_CATEGORY_LABELS[post.category]}
            </span>
          </div>
          <time className="font-mono text-xs text-text-muted" dateTime={post.createdAt}>
            {post.createdAt.slice(0, 10)}
          </time>
        </div>

        <p className="whitespace-pre-line text-base leading-relaxed text-text-primary">
          {post.body}
        </p>

        {post.linkedSong || post.linkedArtist ? (
          <div className="flex flex-wrap gap-2">
            {post.linkedSong ? (
              <Link
                to="/songs/$slug"
                params={{ slug: post.linkedSong.slug }}
                className="inline-flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-text-primary hover:bg-accent/20"
              >
                <span>Song:</span>
                <span className="underline underline-offset-2">{post.linkedSong.label}</span>
              </Link>
            ) : null}
            {post.linkedArtist ? (
              <Link
                to="/artists/$slug"
                params={{ slug: post.linkedArtist.slug }}
                className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-canvas px-3 py-1 text-xs font-medium text-text-secondary hover:border-accent hover:text-text-primary"
              >
                <span>Artist:</span>
                <span>{post.linkedArtist.label}</span>
              </Link>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-start justify-end pt-2">
          {!post.isMine ? (
            <ReportButton targetType="post" targetId={post.id} isAuthenticated={isAuthenticated} />
          ) : null}
        </div>
      </article>

      <PublicCommentsThread
        targetType="post"
        targetId={post.id}
        heading="Replies"
        loginNextPath={`/community/${post.id}`}
        isAuthenticated={isAuthenticated}
        initialComments={comments}
      />
    </div>
  )
}
