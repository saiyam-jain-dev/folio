import { byId, refLinks } from './plan.js'
import { essentials } from './essentials.js'
import { advanced } from './advanced.js'
const chapters = [
  ['Java syntax and execution', 'b0 b1 b2 b3 b11 b4 operators b5 b6 b7 methods b8 b10 b9 j53'],
  [
    'Objects and method calls',
    'b12 oop b13 b16 b14 dispatch constructors b15 object b17 b18 snapshot b19 j49 errors b20',
  ],
  [
    'Collections and generic types',
    'types j41 bridge b22 b23 j42 j43 j50 b24 comparator iteration fun b25 b26 j37 j38 j51',
  ],
  ['Files, time and the JVM', 'b28 b29 j39 j52 j55 b31 j54 b32 j20 j21 j22 j23 j24 j25'],
  [
    'Threads and concurrency',
    'threads j26 j27 publish j28 j29 locks j30 j31 j32 cancel j33 permits j34 j35 j4 scoped j6 scopefail',
  ],
  ['Arrays, strings and searching', 'complexity d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 d10 sort d35 d36'],
  ['Stacks, trees and graphs', 'd11 d12 d13 d14 d15 d16 d17 d37 d18 d19 d20 d21 d22 d23'],
  ['Recursion and dynamic programming', 'd24 d25 d38 d26 d27 d28 d29 d30 d31 d32 d33 d34 d39'],
  ['HTTP, networking and build tools', 's0 x0 x1 x2 x3 x4 s1 s2 s3 s4 x5 x6 j46 s5 s6'],
  ['SQL, indexes and transactions', 'sql x7 x8 x9 x10 x11 x12 x13 x14 acid x15 x16 s7'],
  [
    'Spring and Spring Boot',
    'design s8 s9 factory configcall s10 s11 s12 provider s13 s14 advice s15 startup s16 autoconfig runner s17 override binding s18 s19 versioning s20 s21 s22 s23 s24 reactive',
  ],
  [
    'JPA, Hibernate and consistency',
    's25 s26 flush s27 s28 s29 orphan s30 graph s31 s32 s33 rollback poolwait s34 s35 s36 s37',
  ],
  [
    'Security, testing and deployment',
    's38 s39 s40 s41 s42 s43 s44 s45 s46 containers junit s47 asyncboundary s48 s49 s50 actuator s51 s52 retries s53 s54',
  ],
  ['Backend system design', 'x17 x18 x19 x20 x21 x22 x23 x24 x25 x26 x27 x28 x29 x30 x31 x32 x33'],
  [
    'Java 25 and release changes',
    'j0 j1 j2 j3 j5 j7 j8 j9 j10 j11 j12 j13 j14 j15 j16 j17 j18 j19 j45 j47 j48 j56 j57 j58 j59',
  ],
]
export const legacy =
  'b0 b3 b7 methods b12 b10 b18 b15 b22 b26 j38 s44 s5 s1 sql s7 s8 s12 s15 s17 s18 s20 s21 s32 s45 s38 s25 s51'.split(
    ' ',
  )
export function manuscript(extra = []) {
  const list = chapters.map(([name, ids], i) => ({
    name,
    day: i < 14 ? 'Day ' + (i + 1) : 'Reference',
    topics: ids.split(' ').map((id) => ({ ...(byId[id] || essentials[id] || advanced[id]), id })),
  }))
  if (extra.length)
    list.push({
      name: 'Project notes',
      day: 'Private',
      topics: extra.map((c, i) => ({ ...c, id: 'project-' + (i + 1) })),
    })
  list.push({
    name: 'Further reading',
    day: 'Sources',
    topics: [{ id: 'sources', title: 'Further reading', links: refLinks }],
  })
  let number = 1
  for (const chapter of list)
    for (const topic of chapter.topics) {
      topic.num = number++
      if (topic.id === 'b0') number += 2
    }
  return list
}
