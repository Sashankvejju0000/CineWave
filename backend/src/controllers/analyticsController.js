const { query } = require('../db');

exports.getCreatorAnalytics = async (req, res, next) => {
  try {
    const creatorId = req.user.id;

    // 1. Get all videos by this creator
    const vidSql = `SELECT id, title, views, created_at FROM videos WHERE uploader_id = $1`;
    const vidResult = await query(vidSql, [creatorId]);
    const videos = vidResult.rows;

    let totalViews = 0;
    let totalLikes = 0;
    let totalComments = 0;

    // We aggregate manually to avoid complex SQL parsing in the JSON fallback simulator
    for (const vid of videos) {
      totalViews += parseInt(vid.views || 0, 10);

      // Get likes
      const likeSql = `SELECT * FROM likes WHERE video_id = $1 AND is_like = true`;
      const likeRes = await query(likeSql, [vid.id]);
      totalLikes += likeRes.rowCount;

      // Get comments
      const commSql = `SELECT * FROM comments WHERE video_id = $1 ORDER BY created_at DESC`;
      const commRes = await query(commSql, [vid.id]);
      totalComments += commRes.rowCount;
      
      vid.likes = likeRes.rowCount;
      vid.comments = commRes.rowCount;
    }

    // 2. Get subscriber count
    const subSql = `SELECT COUNT(*) as count FROM subscriptions WHERE creator_id = $1`;
    const subResult = await query(subSql, [creatorId]);
    const totalSubscribers = parseInt(subResult.rows[0].count, 10);

    // 3. Calculate Estimated Revenue (Mock rule: $5 per 1000 views)
    const estimatedRevenue = (totalViews / 1000) * 5.00;

    res.json({
      success: true,
      data: {
        totals: {
          views: totalViews,
          likes: totalLikes,
          comments: totalComments,
          subscribers: totalSubscribers,
          revenue: estimatedRevenue.toFixed(2)
        },
        videos // Return video breakdown as well
      }
    });
  } catch (err) {
    next(err);
  }
};
