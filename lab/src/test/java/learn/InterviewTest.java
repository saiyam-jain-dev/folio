package learn;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseBuilder;
import org.springframework.transaction.UnexpectedRollbackException;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.annotation.Transactional;
import javax.sql.DataSource;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class InterviewTest {
    static class Client {}
    @AutoConfiguration
    static class Defaults {
        @Bean @ConditionalOnMissingBean(Client.class)
        Client client() { return new Client(); }
    }

    @Test void clientDefaultBacksOff() {
        var runner = new ApplicationContextRunner()
                .withConfiguration(AutoConfigurations.of(Defaults.class));
        runner.run(c -> assertNotNull(c.getBean(Client.class)));
        var custom = new Client();
        runner.withBean(Client.class, () -> custom)
                .run(c -> assertSame(custom, c.getBean(Client.class)));
    }

    static class Audit {
        @Transactional public void write() { throw new IllegalStateException(); }
    }

    static class Orders {
        final Audit audit;
        final JdbcTemplate db;
        Orders(Audit audit, JdbcTemplate db) { this.audit = audit; this.db = db; }
        @Transactional public void submit(boolean auditRequired) {
            db.update("insert into orders(id) values (1)");
            if (auditRequired) {
                try { audit.write(); }
                catch (IllegalStateException ignored) { /* Deliberate for the rollback example. */ }
            }
        }
    }

    @Configuration(proxyBeanMethods = false)
    @EnableTransactionManagement
    static class Setup {
        @Bean(destroyMethod = "shutdown")
        org.springframework.jdbc.datasource.embedded.EmbeddedDatabase dataSource() {
            return new EmbeddedDatabaseBuilder().generateUniqueName(true)
                    .setType(org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType.H2).build();
        }
        @Bean DataSourceTransactionManager transactionManager(DataSource ds) {
            return new DataSourceTransactionManager(ds);
        }
        @Bean JdbcTemplate jdbc(DataSource ds) { return new JdbcTemplate(ds); }
        @Bean Audit audit() { return new Audit(); }
        @Bean Orders orders(Audit audit, JdbcTemplate db) { return new Orders(audit, db); }
    }

    @Test void caughtInnerFailurePreventsOuterCommit() {
        new ApplicationContextRunner().withUserConfiguration(Setup.class).run(ctx -> {
            var db = ctx.getBean(JdbcTemplate.class);
            db.execute("create table orders(id int primary key)");
            var orders = ctx.getBean(Orders.class);
            assertThrows(UnexpectedRollbackException.class, () -> orders.submit(true));
            assertEquals(0, db.queryForObject("select count(*) from orders", Integer.class));
            orders.submit(false);
            assertEquals(1, db.queryForObject("select count(*) from orders", Integer.class));
        });
    }

    @Test void scopedValueRestoresOuterValueAfterFailure() {
        var id = ScopedValue.<String>newInstance();
        ScopedValue.where(id, "A").run(() -> {
            assertThrows(IllegalStateException.class, () -> ScopedValue.where(id, "B").run(() -> {
                assertEquals("B", id.get());
                throw new IllegalStateException();
            }));
            assertEquals("A", id.get());
        });
        assertFalse(id.isBound());
    }

    @Test void comparatorDeterminesUniqueness() {
        record Row(long id, long time) {}
        var byTime = Comparator.comparingLong(Row::time);
        var input = List.of(new Row(7, 100), new Row(8, 100));
        var first = new TreeSet<>(byTime);
        var second = new TreeSet<>(byTime.thenComparingLong(Row::id));
        first.addAll(input);
        second.addAll(input);
        assertEquals(1, first.size());
        assertEquals(input, List.copyOf(second));
    }
}
