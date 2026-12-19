export const USER_META = `query($login:String!){
  user(login:$login){
    createdAt
    followers{totalCount}
    following{totalCount}
  }
}`;

// One contributionsCollection window (max 1 year).
export const CONTRIB_YEAR = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){
    contributionsCollection(from:$from,to:$to){
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}
    }
  }
}`;

// Last-year window also carries per-repo commit weights for the languages card.
export const CONTRIB_RECENT = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){
    contributionsCollection(from:$from,to:$to){
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}
      commitContributionsByRepository(maxRepositories:100){
        contributions{totalCount}
        repository{isPrivate languages(first:8,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
      }
    }
  }
}`;

// Owned repositories, paginated (public + private counts; private names never rendered).
export const REPOS_PAGE = `query($login:String!,$cursor:String){
  user(login:$login){
    repositories(first:100,after:$cursor,ownerAffiliations:OWNER,orderBy:{field:STARGAZERS,direction:DESC}){
      totalCount
      pageInfo{hasNextPage endCursor}
      nodes{name isPrivate isFork stargazerCount forkCount pushedAt url description homepageUrl
        primaryLanguage{name}
        languages(first:8,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
    }
  }
}`;

// Live metadata for the featured project repos (public, by slug).
export const REPO_META = `query($owner:String!,$name:String!){
  repository(owner:$owner,name:$name){
    stargazerCount forkCount primaryLanguage{name} pushedAt
  }
}`;

// Calendar-year total (one query per year for the history chart).
export const CONTRIB_TOTAL = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions}}}
}`;

// PRs the user authored in public repos they do not own (open source / collaboration card).
export const OSS_PRS = `query($q:String!,$cursor:String){
  search(query:$q,type:ISSUE,first:100,after:$cursor){
    issueCount
    pageInfo{hasNextPage endCursor}
    nodes{... on PullRequest{merged repository{nameWithOwner isPrivate url owner{login}}}}
  }
}`;
