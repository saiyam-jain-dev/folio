import { basics } from './basics.js'
import { jdk25 } from './jdk25.js'
import { spring } from './spring.js'
import { dsa } from './dsa.js'
import { systems } from './systems.js'

export const byId = { ...basics, ...jdk25, ...spring, ...dsa, ...systems }
export const refLinks = [
  ['Java language rules', 'https://docs.oracle.com/javase/specs/jls/se25/html/index.html'],
  ['Java VM rules', 'https://docs.oracle.com/javase/specs/jvms/se25/html/index.html'],
  ['All JDK 25 proposals', 'https://openjdk.org/projects/jdk/25/'],
  ['Java 25 migration', 'https://docs.oracle.com/en/java/javase/25/migrate/'],
  [
    'Version changes',
    'https://docs.oracle.com/en/java/javase/25/language/java-language-changes-release.html',
  ],
  ['Java roadmap', 'https://roadmap.sh/java'],
  ['Backend roadmap', 'https://roadmap.sh/backend'],
  ['Spring Boot roadmap', 'https://roadmap.sh/spring-boot'],
  ['Boot 3.5 compatibility', 'https://docs.spring.io/spring-boot/3.5/system-requirements.html'],
  ['Spring Boot 4', 'https://docs.spring.io/spring-boot/reference/'],
  ['Spring Framework', 'https://docs.spring.io/spring-framework/reference/'],
  ['Algorithms course', 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/'],
]
